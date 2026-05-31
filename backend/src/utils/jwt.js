/**
 * src/utils/jwt.js
 *
 * Thin, testable wrappers around the jsonwebtoken library.
 *
 * Why wrap it?
 *  - Keeps JWT config (secret, expiry) in one place.
 *  - Provides clear error types so callers can distinguish
 *    expired tokens from tampered ones without coupling to
 *    the underlying library's error classes.
 *  - Makes it trivial to swap out the underlying library later.
 *
 * Token payload shape:
 *   { id: number, email: string, role: 'customer'|'worker'|'admin' }
 */

'use strict';

const jwt = require('jsonwebtoken');
const env = require('../config/env');

// ─── Custom error classes ────────────────────────────────────────────────────

class TokenExpiredError extends Error {
  constructor() {
    super('Token has expired');
    this.name = 'TokenExpiredError';
    this.statusCode = 401;
  }
}

class TokenInvalidError extends Error {
  constructor(detail) {
    super(detail || 'Token is invalid');
    this.name = 'TokenInvalidError';
    this.statusCode = 401;
  }
}

// ─── Sign ────────────────────────────────────────────────────────────────────

/**
 * Generate a signed JWT for the given user payload.
 *
 * @param {{ id: number, email: string, role: string }} payload
 * @returns {string} signed JWT string
 */
function signToken(payload) {
  if (!payload || !payload.id || !payload.role) {
    throw new Error('signToken: payload must include id and role');
  }

  // Only include what RBAC needs — no sensitive fields
  const sanitisedPayload = {
    id:    payload.id,
    email: payload.email,
    role:  payload.role,
  };

  return jwt.sign(sanitisedPayload, env.jwt.secret, {
    expiresIn: env.jwt.expiresIn,
    issuer:    'service-booking-platform',
  });
}

// ─── Verify ──────────────────────────────────────────────────────────────────

/**
 * Verify and decode a JWT string.
 * Throws TokenExpiredError or TokenInvalidError — never returns null.
 *
 * @param {string} token
 * @returns {{ id: number, email: string, role: string, iat: number, exp: number }}
 */
function verifyToken(token) {
  try {
    return jwt.verify(token, env.jwt.secret, {
      issuer: 'service-booking-platform',
    });
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw new TokenExpiredError();
    }
    throw new TokenInvalidError(err.message);
  }
}

// ─── Decode (no verification) ─────────────────────────────────────────────────

/**
 * Decode a JWT without verifying the signature.
 * Use ONLY for logging or debugging — never for auth decisions.
 *
 * @param {string} token
 * @returns {object|null}
 */
function decodeToken(token) {
  return jwt.decode(token);
}

module.exports = {
  signToken,
  verifyToken,
  decodeToken,
  TokenExpiredError,
  TokenInvalidError,
};