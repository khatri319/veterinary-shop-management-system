const express = require('express');
const { query } = require('express-validator');
const { getDashboardSummary } = require('../controllers/dashboardController');
const { authenticate, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticate, requireRole('shop_owner', 'shop_staff'));

router.get(
  '/summary',
  [query('date').optional().matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('Date must be YYYY-MM-DD.')],
  getDashboardSummary
);

module.exports = router;
