const dashboardModel = require('../models/dashboardModel');

exports.getDashboardStats = async () => {
  try { return await dashboardModel.getDashboardStats(); }
  catch (e) { throw new Error(e.message); }
};

exports.getTodaySales = async () => {
  try { return await dashboardModel.getTodaySales(); }
  catch (e) { throw new Error(e.message); }
};

exports.getTodayItems = async () => {
  try { return await dashboardModel.getTodayItems(); }
  catch (e) { throw new Error(e.message); }
};

exports.getLowStockProducts = async () => {
  try { return await dashboardModel.getLowStockProducts(); }
  catch (e) { throw new Error(e.message); }
};

