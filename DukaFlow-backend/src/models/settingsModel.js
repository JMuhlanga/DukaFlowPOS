const db = require('../config/db');

const DEFAULT_SETTINGS = Object.freeze({
  id: 1,
  store_name: 'QuickPOS Coffee Shop',
  store_address: '123 Main Street, City',
  phone_number: '(555) 123-4567',
  print_receipt_automatically: 1,
  sound_notifications: 1,
  low_stock_alerts: 1,
  dark_mode: 0,
  tax_rate: '8.00',
  currency: 'USD',
});

exports.getSettings = async () => {
  try {
    const query = 'SELECT * FROM app_settings WHERE id = 1 LIMIT 1';
    const [rows] = await db.execute(query);
    return rows?.[0] ?? DEFAULT_SETTINGS;
  } catch (error) {
    throw new Error('Failed to get settings');
  }
};

exports.upsertSettings = async (payload) => {
  try {
    const merged = { ...DEFAULT_SETTINGS, ...payload, id: 1 };
    const query = `
      INSERT INTO app_settings (
        id,
        store_name,
        store_address,
        phone_number,
        print_receipt_automatically,
        sound_notifications,
        low_stock_alerts,
        dark_mode,
        tax_rate,
        currency,
        updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
      ON CONFLICT(id) DO UPDATE SET
        store_name                  = excluded.store_name,
        store_address               = excluded.store_address,
        phone_number                = excluded.phone_number,
        print_receipt_automatically = excluded.print_receipt_automatically,
        sound_notifications         = excluded.sound_notifications,
        low_stock_alerts            = excluded.low_stock_alerts,
        dark_mode                   = excluded.dark_mode,
        tax_rate                    = excluded.tax_rate,
        currency                    = excluded.currency,
        updated_at                  = datetime('now')
    `;

    await db.execute(query, [
      1,
      merged.store_name,
      merged.store_address,
      merged.phone_number,
      merged.print_receipt_automatically ? 1 : 0,
      merged.sound_notifications ? 1 : 0,
      merged.low_stock_alerts ? 1 : 0,
      merged.dark_mode ? 1 : 0,
      merged.tax_rate,
      merged.currency,
    ]);

    const fresh = await exports.getSettings();
    return fresh;
  } catch (error) {
    throw new Error('Failed to update settings');
  }
};

exports.DEFAULT_SETTINGS = DEFAULT_SETTINGS;
