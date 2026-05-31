/**
 * src/utils/hash.js
 *
 * Password hashing and comparison using bcryptjs.
 *
 * Why bcryptjs instead of the native bcrypt?
 *  - bcryptjs is a pure-JS implementation with no native bindings,
 *    so it compiles cleanly on every platform without build tools.
 *  - Performance is slightly lower, but at BCRYPT_SALT_ROUNDS=12
 *    the hash takes ~250 ms — perfectly acceptable for auth endpoints.
 *
 * Rules:
 *  1. hashPassword()   — call ONCE before INSERT into users.
 *  2. comparePassword() — call on every login attempt.
 *  3. Never log or expose the plain-text password after this layer.
 */

'use strict';

const bcrypt = require('bcryptjs');
const env    = require('../config/env');

/**
 * Hash a plain-text password.
 *
 * @param {string} plainText  The raw password from the request body.
 * @returns {Promise<string>} The bcrypt hash to store in the DB.
 */
async function hashPassword(plainText) {
  if (typeof plainText !== 'string' || plainText.length === 0) {
    throw new Error('hashPassword: plainText must be a non-empty string');
  }
  const salt = await bcrypt.genSalt(env.bcrypt.saltRounds);
  return bcrypt.hash(plainText, salt);
}

/**
 * Compare a plain-text password against a stored bcrypt hash.
 *
 * @param {string} plainText   The raw password from the login request.
 * @param {string} storedHash  The hash retrieved from the users table.
 * @returns {Promise<boolean>} true if they match, false otherwise.
 */
async function comparePassword(plainText, storedHash) {
  if (!plainText || !storedHash) return false;
  return bcrypt.compare(plainText, storedHash);
}

module.exports = { hashPassword, comparePassword };