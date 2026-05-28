const express = require('express');
const router = express.Router();
const c = require('../controllers/dashboardController');

router.get('/stats',      c.getStats);
router.get('/today-sales', c.getTodaySales);
router.get('/today-items', c.getTodayItems);
router.get('/low-stock',   c.getLowStockProducts);

module.exports = router;
