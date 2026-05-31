/**
 * src/middleware/error.middleware.js
 *
 * Global error handling middleware.
 *
 * Must be registered LAST in app.js — after all routes.
 * Express identifies it as an error handler because it has four
 * parameters: (err, req, res, next).
 *
 * Responsibilities:
 *  1. Catch all errors thrown or passed via next(err) from any
 *     route, controller, or middleware.
 *  2. Map known error types to appropriate HTTP status codes.
 *  3. In development: include the full stack trace in the response.
 *  4. In production: never leak internal details — only a safe message.
 *  5. Always log the full error server-side regardless of environment.
 *
 * Error types handled:
 *  - SyntaxError (malformed JSON body)           → 400
 *  - Custom AppError with statusCode             → statusCode
 *  - MySQL duplicate entry (ER_DUP_ENTRY)        → 409
 *  - MySQL connection failure (ECONNREFUSED)      → 503
 *  - Everything else                             → 500
 */

'use strict';

const env = require('../config/env');

// ─── AppError ─────────────────────────────────────────────────────────────────
/**
 * A custom error class for intentional, expected failures that need a
 * specific HTTP status code and a safe public message.
 *
 * Usage in any service or controller:
 *   const { AppError } = require('../middleware/error.middleware');
 *   throw new AppError('Booking not found', 404);
 */
class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.name      = 'AppError';
    this.statusCode = statusCode;
    this.isOperational = true; // vs. unexpected programming bugs
    Error.captureStackTrace(this, this.constructor);
  }
}

// ─── 404 handler ─────────────────────────────────────────────────────────────
/**
 * notFoundHandler
 * Register this BEFORE errorHandler but AFTER all routes.
 * Catches requests that did not match any defined route.
 */
function notFoundHandler(req, res, next) {
  const err = new AppError(
    `Route not found: ${req.method} ${req.originalUrl}`,
    404
  );
  next(err);
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function getMysqlMessage(code) {
  const map = {
    ER_DUP_ENTRY:              { status: 409, message: 'A record with this value already exists.' },
    ER_NO_REFERENCED_ROW_2:    { status: 400, message: 'Referenced resource does not exist.'     },
    ER_ROW_IS_REFERENCED_2:    { status: 409, message: 'Cannot delete — resource is in use.'     },
    ER_DATA_TOO_LONG:          { status: 400, message: 'Input data exceeds maximum length.'       },
    ER_BAD_NULL_ERROR:         { status: 400, message: 'A required field is missing.'             },
  };
  return map[code] || null;
}

// ─── Global error handler ─────────────────────────────────────────────────────
/**
 * errorHandler
 * Must be the last middleware registered in app.js.
 */
function errorHandler(err, req, res, next) {  // eslint-disable-line no-unused-vars
  // ── Always log the full error ──────────────────────────────────────────────
  console.error('────────────────────────────────────────────────────');
  console.error(`[ERROR] ${new Date().toISOString()}`);
  console.error(`Route : ${req.method} ${req.originalUrl}`);
  console.error(`Name  : ${err.name || 'Error'}`);
  console.error(`Code  : ${err.code || 'N/A'}`);
  console.error(`Msg   : ${err.message}`);
  if (env.isDev) console.error(err.stack);
  console.error('────────────────────────────────────────────────────');

  // ── Already sent headers — delegate to Express default ────────────────────
  if (res.headersSent) return next(err);

  // ── Map error type to status + safe message ────────────────────────────────
  let statusCode = 500;
  let message    = 'Internal server error';

  if (err instanceof AppError && err.isOperational) {
    statusCode = err.statusCode;
    message    = err.message;

  } else if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    // express JSON body-parser throws this for malformed JSON
    statusCode = 400;
    message    = 'Invalid JSON in request body';

  } else if (err.code && getMysqlMessage(err.code)) {
    const mapped = getMysqlMessage(err.code);
    statusCode   = mapped.status;
    message      = mapped.message;

  } else if (err.code === 'ECONNREFUSED' || err.code === 'PROTOCOL_CONNECTION_LOST') {
    statusCode = 503;
    message    = 'Database connection failed. Please try again later.';
  }

  // ── Build response ─────────────────────────────────────────────────────────
  const body = {
    success: false,
    message,
    data:    null,
  };

  // Attach stack trace only in development
  if (env.isDev && statusCode === 500) {
    body.debug = {
      name:  err.name,
      stack: err.stack,
    };
  }

  res.status(statusCode).json(body);
}

module.exports = { AppError, notFoundHandler, errorHandler };