const { DatabaseSync } = require('node:sqlite');
const path = require('path');
require('dotenv').config();

const DB_PATH = process.env.DB_PATH || path.join(__dirname, '../../../data/dukaflow.db');

const db = new DatabaseSync(DB_PATH);
db.exec("PRAGMA journal_mode = WAL");
db.exec("PRAGMA foreign_keys = ON");

console.log(`SQLite database connected: ${DB_PATH}`);

const SELECT_RE = /^\s*(SELECT|WITH|EXPLAIN)\b/i;

function runStatement(sql, params = []) {
  const stmt = db.prepare(sql);
  if (SELECT_RE.test(sql)) {
    return [stmt.all(...params)];
  }
  const info = stmt.run(...params);
  return [{ insertId: Number(info.lastInsertRowid), affectedRows: info.changes }];
}

function execute(sql, params = []) {
  return Promise.resolve(runStatement(sql, params));
}

function getConnection() {
  let inTransaction = false;
  return Promise.resolve({
    execute(sql, params = []) {
      return Promise.resolve(runStatement(sql, params));
    },
    beginTransaction() {
      db.exec('BEGIN');
      inTransaction = true;
      return Promise.resolve();
    },
    commit() {
      if (inTransaction) {
        db.exec('COMMIT');
        inTransaction = false;
      }
      return Promise.resolve();
    },
    rollback() {
      if (inTransaction) {
        try { db.exec('ROLLBACK'); } catch (_) {}
        inTransaction = false;
      }
      return Promise.resolve();
    },
    release() {},
  });
}

module.exports = { execute, query: execute, getConnection };
