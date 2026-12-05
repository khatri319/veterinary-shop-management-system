const express = require('express');
const { body, query } = require('express-validator');
const { createSale, listSales, getDailySalesSummary, getDigitalBill } = require('../controllers/saleController');
const { authenticate, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticate, requireRole('shop_owner', 'shop_staff'));

// Both Shop Owner and Shop Staff can record sales, view sales, and generate bills
router.get('/', listSales);

router.get(
  '/daily',
  [
    query('date')
      .optional()
      .matches(/^\d{4}-\d{2}-\d{2}$/)
      .withMessage('Date must be in YYYY-MM-DD format.'),
  ],
  getDailySalesSummary
);

router.get('/:id/bill', getDigitalBill);

router.post(
  '/',
  [
    body('customer_name').optional().trim().isLength({ max: 120 }),
    body('payment_method').optional({ nullable: true }).isString().trim().isLength({ max: 40 }).withMessage('Payment method must be 40 characters or less.'),
    body('items').isArray({ min: 1 }).withMessage('At least one product item is required.'),
    body('items.*.medicine_id').isInt({ gt: 0 }).withMessage('Valid medicine_id is required.'),
    body('items.*.quantity').isInt({ gt: 0 }).withMessage('Quantity must be a positive integer.'),
  ],
  createSale
);

module.exports = router;
