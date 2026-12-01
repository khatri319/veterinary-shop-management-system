const express = require('express');
const { body } = require('express-validator');
const {
  register,
  registerConsumer,
  login,
  logout,
  changePassword,
  getProfile,
} = require('../controllers/authController');
const { authenticate } = require('../middleware/authMiddleware');

const router = express.Router();

const baseRegistrationValidation = [
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 characters.'),
  body('username')
    .trim()
    .isLength({ min: 3, max: 50 })
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username must be 3-50 alphanumeric or underscore characters.'),
  body('email').trim().isEmail().withMessage('Valid email is required.'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long.'),
  body('confirmPassword').custom((value, { req }) => {
    if (value !== req.body.password) {
      throw new Error('Password confirmation does not match password.');
    }
    return true;
  }),
];

router.post(
  '/register',
  [
    ...baseRegistrationValidation,
    body('role')
      .optional()
      .isIn(['shop_owner', 'consumer'])
      .withMessage('Public registration supports consumer or initial shop_owner.'),
  ],
  register
);

router.post('/register-consumer', baseRegistrationValidation, registerConsumer);

router.post(
  '/login',
  [
    body('identifier').trim().notEmpty().withMessage('Username or email is required.'),
    body('password').notEmpty().withMessage('Password is required.'),
  ],
  login
);

router.post('/logout', authenticate, logout);

router.get('/me', authenticate, getProfile);

router.put(
  '/change-password',
  authenticate,
  [
    body('currentPassword').notEmpty().withMessage('Current password is required.'),
    body('newPassword')
      .isLength({ min: 8 })
      .withMessage('New password must be at least 8 characters long.')
      .custom((value, { req }) => {
        if (value === req.body.currentPassword) {
          throw new Error('New password must differ from current password.');
        }
        return true;
      }),
    body('confirmPassword').custom((value, { req }) => {
      if (value !== req.body.newPassword) {
        throw new Error('Password confirmation does not match new password.');
      }
      return true;
    }),
  ],
  changePassword
);

module.exports = router;
