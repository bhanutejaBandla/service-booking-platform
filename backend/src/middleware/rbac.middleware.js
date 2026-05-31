/**
 * src/middleware/rbac.middleware.js
 *
 * Role-Based Access Control middleware.
 *
 * MUST be used AFTER authenticate() — it reads req.user which
 * authenticate() sets.
 *
 * Design:
 *  - authorize() is a higher-order function that returns middleware.
 *  - It accepts one or more allowed roles as arguments.
 *  - The role is ALWAYS read from the verified JWT payload (req.user.role),
 *    NEVER from the request body or query string.
 *
 * Usage in routes:
 *   const { authenticate }         = require('../middleware/auth.middleware');
 *   const { authorize }            = require('../middleware/rbac.middleware');
 *
 *   // Only admins
 *   router.get('/admin/users', authenticate, authorize('admin'), handler);
 *
 *   // Workers and admins
 *   router.put('/jobs/:id', authenticate, authorize('worker', 'admin'), handler);
 *
 *   // All authenticated users (any role)
 *   router.get('/profile', authenticate, authorize('customer', 'worker', 'admin'), handler);
 */

'use strict';

const { forbidden } = require('../utils/response');

// All valid roles in the system — single source of truth
const VALID_ROLES = ['customer', 'worker', 'admin'];

/**
 * authorize
 *
 * @param  {...string} allowedRoles  One or more of: 'customer', 'worker', 'admin'
 * @returns {import('express').RequestHandler}
 */
function authorize(...allowedRoles) {
  // Validate at route-definition time (startup), not per-request
  for (const role of allowedRoles) {
    if (!VALID_ROLES.includes(role)) {
      throw new Error(
        `authorize(): "${role}" is not a valid role. Valid roles: ${VALID_ROLES.join(', ')}`
      );
    }
  }

  return function rbacMiddleware(req, res, next) {
    // authenticate() must have run first
    if (!req.user || !req.user.role) {
      return forbidden(res, 'Access denied. Authentication required.');
    }

    if (!allowedRoles.includes(req.user.role)) {
      return forbidden(
        res,
        `Access denied. Required role: ${allowedRoles.join(' or ')}.`
      );
    }

    next();
  };
}

module.exports = { authorize, VALID_ROLES };