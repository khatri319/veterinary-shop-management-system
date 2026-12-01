const express = require('express');
const { body } = require('express-validator');
const { listUsers, createUser, updateUser } = require('../controllers/userController');
const { authenticate, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticate, requireRole('shop_owner'));

router.get('/', listUsers);

router.post(
  '/',
  [
    body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name is required.'),
    body('username')
      .trim()
      .isLength({ min: 3, max: 50 })
      .matches(/^[a-zA-Z0-9_]+$/)
      .withMessage('Valid username is required.'),
    body('email').trim().isEmail().withMessage('Valid email is required.'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters.'),
    body('role').isIn(['shop_owner', 'shop_staff', 'consumer']).withMessage('Invalid role.'),
  ],
  createUser
);

router.patch(
  '/:id',
  [
    body('role').optional().isIn(['shop_owner', 'shop_staff', 'consumer']),
    body('is_active').optional().isBoolean(),
  ],
  updateUser
);

module.exports = router;
