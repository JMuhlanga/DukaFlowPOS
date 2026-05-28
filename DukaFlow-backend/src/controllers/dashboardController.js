const dashboardService = require('../services/dashboardService');

exports.getStats = async (req, res) => {
  try { res.json(await dashboardService.getDashboardStats()); }
  catch (e) { res.status(500).json({ error: e.message }); }
};

exports.getTodaySales = async (req, res) => {
  try { res.json(await dashboardService.getTodaySales()); }
  catch (e) { res.status(500).json({ error: e.message }); }
};

exports.getTodayItems = async (req, res) => {
  try { res.json(await dashboardService.getTodayItems()); }
  catch (e) { res.status(500).json({ error: e.message }); }
};

exports.getLowStockProducts = async (req, res) => {
  try { res.json(await dashboardService.getLowStockProducts()); }
  catch (e) { res.status(500).json({ error: e.message }); }
};

