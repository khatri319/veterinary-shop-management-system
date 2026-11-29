const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');

/**
 * Verifies Bearer JWT token, checks token revocation list (for secure logout),
 * and verifies that the user account is still active.
 */
async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authentication required. Please log in.' });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return res.status(401).json({ message: 'Authentication token is missing.' });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({ message: 'Server authentication configuration error.' });
    }

    const decoded = jwt.verify(token, secret);

    if (decoded.jti) {
      const [revokedRows] = await pool.execute(
        'SELECT token_id FROM revoked_tokens WHERE jti = ? LIMIT 1',
        [decoded.jti]
      );
      if (revokedRows.length > 0) {
        return res.status(401).json({ message: 'Session has been terminated. Please log in again.' });
      }
    }

    const [users] = await pool.execute(
      'SELECT user_id, name, username, email, role, is_active FROM users WHERE user_id = ? LIMIT 1',
      [decoded.sub]
    );

    if (users.length === 0 || !users[0].is_active) {
      return res.status(401).json({ message: 'User account not found or deactivated.' });
    }

    req.user = users[0];
    req.auth = { jti: decoded.jti || null, exp: decoded.exp || null };
    return next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Session expired. Please log in again.' });
    }
    if (err.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: 'Invalid authentication token.' });
    }
    return next(err);
  }
}

/**
 * Restricts route access to users holding one of the permitted roles.
 * @param  {...string} allowedRoles - e.g., 'shop_owner', 'shop_staff'
 */
function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required.' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: 'Forbidden: you do not have permission to perform this action.',
      });
    }
    return next();
  };
}

module.exports = { authenticate, requireRole };
