/**
 * src/middleware/validate.middleware.js
 *
 * Validation middleware using express-validator.
 *
 * How it works:
 *  1. Each route file defines an array of express-validator check() chains
 *     (called a "validation schema").
 *  2. Those chains run as middleware on the route, populating the internal
 *     error store.
 *  3. validate() is the FINAL item in the chain — it reads the error store
 *     and either sends a 422 response or calls next().
 *
 * Usage in a route file:
 *   const { body }    = require('express-validator');
 *   const { validate } = require('../middleware/validate.middleware');
 *
 *   const loginSchema = [
 *     body('email').isEmail().withMessage('Must be a valid email'),
 *     body('password').notEmpty().withMessage('Password is required'),
 *   ];
 *
 *   router.post('/login', loginSchema, validate, authController.login);
 *
 * The 422 response body shape:
 *   {
 *     success: false,
 *     message: "Validation failed",
 *     data: {
 *       errors: [
 *         { field: "email",    message: "Must be a valid email" },
 *         { field: "password", message: "Password is required"  }
 *       ]
 *     }
 *   }
 */

'use strict';

const { validationResult } = require('express-validator');
const { validationError }  = require('../utils/response');

/**
 * validate
 *
 * Reads express-validator results.
 * On error → sends 422 with normalised error array.
 * On clean → calls next().
 *
 * @type {import('express').RequestHandler}
 */
function validate(req, res, next) {
  const result = validationResult(req);

  if (!result.isEmpty()) {
    // Normalise to { field, message } — strip internal express-validator fields
    const errors = result.array().map((err) => ({
      field:   err.path  || err.param || 'unknown',
      message: err.msg,
    }));

    return validationError(res, 'Validation failed', errors);
  }

  next();
}

module.exports = { validate };