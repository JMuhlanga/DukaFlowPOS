const db = require('../config/db');

exports.getTodaySales = async () => {
  const [rows] = await db.execute(`
    SELECT
      s.id,
      s.created_at,
      s.total_amount,
      s.payment_method,
      COUNT(si.id) AS item_count,
      u.username
    FROM sales s
    LEFT JOIN sale_items si ON si.sale_id = s.id
    LEFT JOIN users u ON u.id = s.user_id
    WHERE date(s.created_at) = date('now')
    GROUP BY s.id
    ORDER BY s.created_at DESC
  `);
  return rows;
};

exports.getTodayItems = async () => {
  const [rows] = await db.execute(`
    SELECT
      p.id,
      p.name,
      p.category,
      SUM(si.quantity)               AS qty_sold,
      SUM(si.quantity * si.unit_price) AS revenue
    FROM sale_items si
    JOIN products p ON p.id = si.product_id
    JOIN sales   s ON s.id = si.sale_id
    WHERE date(s.created_at) = date('now')
    GROUP BY p.id, p.name, p.category
    ORDER BY qty_sold DESC
  `);
  return rows;
};

exports.getLowStockProducts = async () => {
  const [rows] = await db.execute(`
    SELECT id, name, sku, category, stock_quantity, min_stock_level
    FROM products
    WHERE stock_quantity <= min_stock_level
    ORDER BY stock_quantity ASC
  `);
  return rows;
};

exports.getDashboardStats = async () => {
  // Assumes `sales.created_at` exists (typical MySQL TIMESTAMP/DATETIME DEFAULT CURRENT_TIMESTAMP).
  // If your column is named differently, update these queries accordingly.
  const [[salesToday]] = await db.execute(
    `SELECT
      COALESCE(SUM(total_amount), 0) AS today_income,
      COUNT(*) AS today_transactions
    FROM sales
    WHERE date(created_at) = date('now')`
  );

  const [[itemsToday]] = await db.execute(
    `SELECT
      COALESCE(SUM(si.quantity), 0) AS today_items_sold
    FROM sale_items si
    JOIN sales s ON s.id = si.sale_id
    WHERE date(s.created_at) = date('now')`
  );

  const [[lowStock]] = await db.execute(
    `
    SELECT
      COUNT(*) AS low_stock_items
    FROM products
    WHERE stock_quantity <= min_stock_level
    `
  );

  return {
    today_income: Number(salesToday?.today_income ?? 0),
    today_transactions: Number(salesToday?.today_transactions ?? 0),
    today_items_sold: Number(itemsToday?.today_items_sold ?? 0),
    low_stock_items: Number(lowStock?.low_stock_items ?? 0),
  };
};

