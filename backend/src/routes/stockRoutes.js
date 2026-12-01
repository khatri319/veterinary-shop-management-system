const express = require('express');
const { body } = require('express-validator');
const { listMovements, adjustStock } = require('../controllers/stockController');
const { authenticate, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticate, requireRole('shop_owner', 'shop_staff'));

// Shop Owner and Shop Staff can inspect stock movement history
router.get('/movements', listMovements);

// Only Shop Owner can manually restock or adjust stock levels
router.post(
  '/adjust',
  requireRole('shop_owner'),
  [
    body('medicine_id').isInt({ gt: 0 }).withMessage('Valid medicine_id is required.'),
    body('movement_type').isIn(['RESTOCK', 'ADJUSTMENT']).withMessage('Type must be RESTOCK or ADJUSTMENT.'),
    body('quantity_change')
      .isInt()
      .custom((v) => Number(v) !== 0)
      .withMessage('Quantity change must be a non-zero integer.'),
  ],
  adjustStock
);

module.exports = router;
