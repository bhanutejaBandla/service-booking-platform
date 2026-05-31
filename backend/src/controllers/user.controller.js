/**
 * src/controllers/user.controller.js
 *
 * HTTP layer for user profile operations.
 *
 * Responsibilities:
 *  1. Extract the authenticated user ID from req.user (set by authenticate middleware).
 *  2. Pass relevant data to the service layer.
 *  3. Format and send the HTTP response using utils/response helpers.
 *  4. Forward unexpected errors to the global error handler via next(err).
 *
 * What this controller must NOT do:
 *  ✗  Query the database directly.
 *  ✗  Contain any business logic.
 *  ✗  Call res.json() directly — always use response helpers.
 *  ✗  Read req.params.id to identify the user — always use req.user.id
 *     from the verified JWT so users can only access their own profile.
 */

'use strict';

const UserService    = require('../services/user.service');
const { ok }         = require('../utils/response');

// ─── getProfile ───────────────────────────────────────────────────────────────

/**
 * GET /api/users/profile
 *
 * Returns the full public profile of the currently authenticated user.
 * Identity comes from req.user.id — the verified JWT payload.
 * No URL parameter is needed or accepted.
 *
 * Success → 200 OK { user }
 * Missing → 404     (thrown by service if account was deleted)
 *
 * @type {import('express').RequestHandler}
 */
async function getProfile(req, res, next) {
  try {
    const user = await UserService.getProfile(req.user.id);

    return ok(res, 'Profile retrieved successfully.', { user });
  } catch (err) {
    next(err);
  }
}

// ─── updateProfile ────────────────────────────────────────────────────────────

/**
 * PUT /api/users/profile
 *
 * Updates allowed fields on the authenticated user's profile.
 * Allowed: name, phone, avatar_url.
 * Blocked: email, password, role, is_active (rejected at validation layer).
 *
 * Success → 200 OK { user }  — returns the full updated profile
 * Missing → 404              (thrown by service if account was deleted)
 *
 * @type {import('express').RequestHandler}
 */
async function updateProfile(req, res, next) {
  try {
    const updatedUser = await UserService.updateProfile(req.user.id, req.body);

    return ok(res, 'Profile updated successfully.', { user: updatedUser });
  } catch (err) {
    next(err);
  }
}

module.exports = { getProfile, updateProfile };