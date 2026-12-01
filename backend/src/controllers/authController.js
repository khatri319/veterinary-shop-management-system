const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const { pool } = require('../config/db');

const BCRYPT_ROUNDS = 12;

function signToken(user) {
  const jti = crypto.randomUUID();
  const expiresIn = process.env.JWT_EXPIRES_IN || '8h';
  const token = jwt.sign(
    {
      sub: user.user_id,
      username: user.username,
      role: user.role,
      jti,
    },
    process.env.JWT_SECRET,
    { expiresIn }
  );
  return { token, jti };
}

/**
 * POST /api/auth/register
 * Registers a new user. Allows 'shop_owner' only for initial shop bootstrap;
 * subsequent public registrations are assigned 'consumer'. Staff accounts can
 * only be created by an authenticated Shop Owner via POST /api/users.
 */
async function register(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }

    const { name, username, email, password, role } = req.body;
    const requestedRole = role === 'shop_owner' ? 'shop_owner' : 'consumer';

    const [existing] = await pool.execute(
      'SELECT user_id FROM users WHERE username = ? OR email = ? LIMIT 1',
      [username.trim(), email.trim().toLowerCase()]
    );
    if (existing.length > 0) {
      return res.status(409).json({ message: 'Username or email is already registered.' });
    }

    let assignedRole = 'consumer';
    if (requestedRole === 'shop_owner') {
      const [owners] = await pool.execute(
        "SELECT user_id FROM users WHERE role = 'shop_owner' LIMIT 1"
      );
      if (owners.length > 0) {
        return res.status(403).json({
          message: 'A Shop Owner already exists. Only an authenticated Shop Owner can create another owner account.',
        });
      }
      assignedRole = 'shop_owner';
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const [result] = await pool.execute(
      'INSERT INTO users (name, username, email, password_hash, role) VALUES (?, ?, ?, ?, ?)',
      [name.trim(), username.trim(), email.trim().toLowerCase(), passwordHash, assignedRole]
    );

    const user = {
      user_id: result.insertId,
      name: name.trim(),
      username: username.trim(),
      email: email.trim().toLowerCase(),
      role: assignedRole,
    };

    const { token } = signToken(user);
    return res.status(201).json({
      message: 'User registered successfully.',
      token,
      user,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/auth/register-consumer
 * Public endpoint for customer self-registration.
 * ALWAYS assigns role = 'consumer' on the server regardless of request payload.
 */
async function registerConsumer(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }

    const { name, username, email, password } = req.body;

    const [existing] = await pool.execute(
      'SELECT user_id FROM users WHERE username = ? OR email = ? LIMIT 1',
      [username.trim(), email.trim().toLowerCase()]
    );
    if (existing.length > 0) {
      return res.status(409).json({ message: 'Username or email is already registered.' });
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const assignedRole = 'consumer';
    const [result] = await pool.execute(
      'INSERT INTO users (name, username, email, password_hash, role) VALUES (?, ?, ?, ?, ?)',
      [name.trim(), username.trim(), email.trim().toLowerCase(), passwordHash, assignedRole]
    );

    const user = {
      user_id: result.insertId,
      name: name.trim(),
      username: username.trim(),
      email: email.trim().toLowerCase(),
      role: assignedRole,
    };

    const { token } = signToken(user);
    return res.status(201).json({
      message: 'Consumer account created successfully.',
      token,
      user,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/auth/login
 * Authenticates a user via username or email and password.
 */
async function login(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }

    const { identifier, password } = req.body;
    const cleanId = identifier.trim();

    const [rows] = await pool.execute(
      `SELECT user_id, name, username, email, password_hash, role, is_active
       FROM users
       WHERE username = ? OR email = ?
       LIMIT 1`,
      [cleanId, cleanId.toLowerCase()]
    );

    if (rows.length === 0) {
      return res.status(401).json({ message: 'Invalid username/email or password.' });
    }

    const user = rows[0];
    if (!user.is_active) {
      return res.status(403).json({ message: 'Account is deactivated. Contact the Shop Owner.' });
    }

    const passwordMatches = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatches) {
      return res.status(401).json({ message: 'Invalid username/email or password.' });
    }

    const { token } = signToken(user);
    return res.json({
      message: 'Login successful.',
      token,
      user: {
        user_id: user.user_id,
        name: user.name,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/auth/logout
 * Revokes the current JWT token so it cannot be reused.
 */
async function logout(req, res, next) {
  try {
    if (req.auth && req.auth.jti && req.auth.exp) {
      const expiresAt = new Date(req.auth.exp * 1000);
      await pool.execute(
        'INSERT IGNORE INTO revoked_tokens (jti, user_id, expires_at) VALUES (?, ?, ?)',
        [req.auth.jti, req.user.user_id, expiresAt]
      );
    }
    return res.json({ message: 'Logged out successfully.' });
  } catch (err) {
    return next(err);
  }
}

/**
 * PUT /api/auth/change-password
 * Verifies current password and updates to a newly hashed password.
 */
async function changePassword(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }

    const { currentPassword, newPassword } = req.body;
    const [rows] = await pool.execute(
      'SELECT password_hash FROM users WHERE user_id = ? LIMIT 1',
      [req.user.user_id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const isCurrentValid = await bcrypt.compare(currentPassword, rows[0].password_hash);
    if (!isCurrentValid) {
      return res.status(400).json({ message: 'Current password is incorrect.' });
    }

    const newHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
    await pool.execute('UPDATE users SET password_hash = ? WHERE user_id = ?', [
      newHash,
      req.user.user_id,
    ]);

    if (req.auth && req.auth.jti && req.auth.exp) {
      await pool.execute(
        'INSERT IGNORE INTO revoked_tokens (jti, user_id, expires_at) VALUES (?, ?, ?)',
        [req.auth.jti, req.user.user_id, new Date(req.auth.exp * 1000)]
      );
    }

    return res.json({ message: 'Password updated successfully. Please log in with your new password.' });
  } catch (err) {
    return next(err);
  }
}

async function getProfile(req, res) {
  return res.json({ user: req.user });
}

module.exports = { register, registerConsumer, login, logout, changePassword, getProfile };
