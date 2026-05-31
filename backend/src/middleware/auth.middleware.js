/**
 * src/middleware/auth.middleware.js
 *
 * JWT verification middleware.
 *
 * Extracts the Bearer token from the Authorization header,
 * verifies it, and attaches the decoded payload to req.user.
 *
 * req.user shape after this middleware runs:
 *   { id: number, email: string, role: 'customer'|'worker'|'admin' }
 *
 * Usage in routes:
 *   router.get('/profile', authenticate, userController.getProfile);
 */

'use strict';

const { verifyToken, TokenExpiredError, TokenInvalidError } = require('../utils/jwt');
const { unauthorized } = require('../utils/response');

/**
 * authenticate
 *
 * Reads `Authorization: Bearer <token>` from the request header.
 * On success, attaches decoded payload to req.user and calls next().
 * On failure, sends a 401 response immediately — no next() call.
 */
function authenticate(req, res, next) {
  try {
    const authHeader = req.headers['authorization'];

    // 1. Header must exist
    if (!authHeader) {
      return unauthorized(res, 'Authorization header is missing');
    }

    // 2. Must be in "Bearer <token>" format
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer') {
      return unauthorized(res, 'Authorization header format must be: Bearer <token>');
    }

    const token = parts[1];

    // 3. Token must not be empty
    if (!token) {
      return unauthorized(res, 'Token is missing');
    }

    // 4. Verify — throws on invalid/expired
    const decoded = verifyToken(token);

    // 5. Attach to request for downstream middleware and controllers
    req.user = {
      id:    decoded.id,
      email: decoded.email,
      role:  decoded.role,
    };

    next();
  } catch (err) {
    if (err instanceof TokenExpiredError) {
      return unauthorized(res, 'Token has expired. Please log in again.');
    }
    if (err instanceof TokenInvalidError) {
      return unauthorized(res, 'Token is invalid.');
    }
    // Unexpected error — pass to global error handler
    next(err);
  }
}

module.exports = { authenticate };