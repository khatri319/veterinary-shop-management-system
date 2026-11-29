const bcrypt = require('bcryptjs');
const { validationResult } = require('express-validator');
const { pool } = require('../config/db');

/**
 * GET /api/users (Shop Owner only)
 */
async function listUsers(_req, res, next) {
  try {
    const [users] = await pool.execute(
      'SELECT user_id, name, username, email, role, is_active, created_at FROM users ORDER BY created_at DESC'
    );
    return res.json({ users });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/users (Shop Owner creates staff or owner account)
 */
async function createUser(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }

    const { name, username, email, password, role } = req.body;
    const [existing] = await pool.execute(
      'SELECT user_id FROM users WHERE username = ? OR email = ? LIMIT 1',
      [username.trim(), email.trim().toLowerCase()]
    );
    if (existing.length > 0) {
      return res.status(409).json({ message: 'Username or email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const [result] = await pool.execute(
      'INSERT INTO users (name, username, email, password_hash, role) VALUES (?, ?, ?, ?, ?)',
      [name.trim(), username.trim(), email.trim().toLowerCase(), passwordHash, role]
    );

    return res.status(201).json({
      message: 'User created successfully.',
      user: {
        user_id: result.insertId,
        name: name.trim(),
        username: username.trim(),
        email: email.trim().toLowerCase(),
        role,
        is_active: 1,
      },
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * PATCH /api/users/:id (Shop Owner updates role or active status)
 */
async function updateUser(req, res, next) {
  try {
    const userId = Number(req.params.id);
    const { role, is_active } = req.body;

    if (userId === req.user.user_id && is_active === false) {
      return res.status(400).json({ message: 'You cannot deactivate your own account.' });
    }

    await pool.execute(
      'UPDATE users SET role = COALESCE(?, role), is_active = COALESCE(?, is_active) WHERE user_id = ?',
      [role || null, typeof is_active === 'boolean' ? Number(is_active) : null, userId]
    );

    const [rows] = await pool.execute(
      'SELECT user_id, name, username, email, role, is_active, created_at FROM users WHERE user_id = ?',
      [userId]
    );
    if (rows.length === 0) {
      return res.status(404).json({ message: 'User not found.' });
    }

    return res.json({ message: 'User updated successfully.', user: rows[0] });
  } catch (err) {
    return next(err);
  }
}

module.exports = { listUsers, createUser, updateUser };
