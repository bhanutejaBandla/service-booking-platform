/**
 * src/controllers/auth.controller.js
 *
 * HTTP request/response layer for authentication.
 *
 * Responsibilities of a controller (and ONLY these):
 *  1. Extract validated data from req.body (validation already ran).
 *  2. Call the correct service function.
 *  3. Map the result to an HTTP response using utils/response helpers.
 *  4. Pass unexpected errors to next() for the global error handler.
 *
 * What controllers must NOT do:
 *  ✗  Write SQL or call the DB directly.
 *  ✗  Contain business logic (hashing, token signing, existence checks).
 *  ✗  Call res.json() directly — use response helpers only.
 */

'use strict';

const AuthService         = require('../services/auth.service');
const { created, ok }     = require('../utils/response');

// ─── register ─────────────────────────────────────────────────────────────────

/**
 * POST /api/auth/register
 *
 * Registers a new customer account.
 * Validation is performed by the route's schema before this runs.
 *
 * Success  → 201 Created  { user, token }
 * Conflict → 409          (email already taken — thrown by service)
 * Errors   → delegated to errorHandler via next()
 *
 * @type {import('express').RequestHandler}
 */
async function register(req, res, next) {
  try {
    const { name, email, password, phone } = req.body;

    const result = await AuthService.register({ name, email, password, phone });

    return created(res, 'Account created successfully.', {
      user:  result.user,
      token: result.token,
    });
  } catch (err) {
    next(err);
  }
}

// ─── login ────────────────────────────────────────────────────────────────────

/**
 * POST /api/auth/login
 *
 * Authenticates a user and returns a JWT.
 * Validation is performed by the route's schema before this runs.
 *
 * Success       → 200 OK  { user, token }
 * Bad creds     → 401     (thrown by service)
 * Suspended     → 403     (thrown by service)
 * Errors        → delegated to errorHandler via next()
 *
 * @type {import('express').RequestHandler}
 */
async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const result = await AuthService.login({ email, password });

    return ok(res, 'Login successful.', {
      user:  result.user,
      token: result.token,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login };