const express = require('express');
const { body, query } = require('express-validator');
const { listLedgerEntries, createLedgerEntry, deleteLedgerEntry } = require('../controllers/dashboardController');
const { authenticate, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticate, requireRole('shop_owner'));

router.get(
  '/',
  [query('date').optional().matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('Date must be YYYY-MM-DD.')],
  listLedgerEntries
);

router.post(
  '/',
  [
    body('entry_date').optional().matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('entry_date must be YYYY-MM-DD.'),
    body('type').isIn(['opening', 'expense', 'deposit', 'withdrawal']).withMessage('Type must be opening, expense, deposit, or withdrawal.'),
    body('amount').isFloat({ min: 0 }).withMessage('Amount must be 0 or greater.'),
    body('note').optional({ nullable: true }).isString().isLength({ max: 255 }).withMessage('Note must be 255 characters or less.'),
    body('payment_method').optional({ nullable: true }).isString().isLength({ max: 40 }).withMessage('Payment method must be 40 characters or less.'),
  ],
  createLedgerEntry
);

router.delete('/:id', deleteLedgerEntry);

module.exports = router;
