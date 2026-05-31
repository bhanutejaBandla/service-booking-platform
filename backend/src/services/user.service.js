/**
 * src/services/user.service.js
 *
 * Business logic layer for user profile operations.
 *
 * Owns all decisions about:
 *  — Is the requesting user allowed to read/modify this profile?
 *  — Which fields are safe to update?
 *  — What is returned after a successful update?
 *
 * Rules:
 *  ✓  Calls UserModel for all DB reads and writes.
 *  ✓  Throws AppError for all expected failures.
 *  ✓  Returns plain objects — never res/req references.
 *  ✗  No SQL here.
 *  ✗  No password hashing here (belongs in auth.service).
 *  ✗  No email updates — email is the login identity; changing it
 *     requires a dedicated verified-email-change flow (future module).
 */

'use strict';

const UserModel          = require('../models/user.model');
const { AppError }       = require('../middleware/error.middleware');

// ─── getProfile ───────────────────────────────────────────────────────────────

/**
 * Return the public profile of the currently authenticated user.
 *
 * Why look up by id from the token rather than just returning the
 * token payload?  The token is a snapshot from login time.  The DB
 * row is the source of truth — name, phone, or avatar_url may have
 * changed since the token was issued.
 *
 * @param {number} userId   — from req.user.id (JWT payload)
 * @returns {Promise<object>}  Public user row (no password_hash)
 */
async function getProfile(userId) {
  const user = await UserModel.findById(userId);

  if (!user) {
    // Guard: the user deleted their account between issuing the token
    // and making this request (edge case but must be handled).
    throw new AppError('User account not found.', 404);
  }

  return user;
}

// ─── updateProfile ────────────────────────────────────────────────────────────

/**
 * Update allowed profile fields for the authenticated user.
 *
 * Allowed fields:  name, phone, avatar_url
 * Blocked fields:  email  (identity — requires separate verified flow)
 *                  password (requires current-password confirmation — future)
 *                  role     (admin-only operation)
 *                  is_active (admin-only operation)
 *
 * The model's updateById() uses its own allowed-field whitelist as a
 * second line of defence, but we filter here too for clarity.
 *
 * Flow:
 *  1. Verify the user still exists.
 *  2. Build a clean update payload from only the allowed fields.
 *  3. Guard: if nothing valid was sent, return the current profile unchanged.
 *  4. Persist via model.
 *  5. Re-fetch the updated row and return it.
 *
 * @param {number} userId   — from req.user.id (JWT payload)
 * @param {object} body     — raw req.body (already validated by schema)
 * @returns {Promise<object>}  Updated public user row
 */
async function updateProfile(userId, body) {

  // ── 1. Confirm user still exists ─────────────────────────────────────────────
  const existing = await UserModel.findById(userId);
  if (!existing) {
    throw new AppError('User account not found.', 404);
  }

  // ── 2. Build safe update payload — only allowed fields ───────────────────────
  const updateData = {};

  if (body.name       !== undefined) updateData.name       = body.name.trim();
  if (body.phone      !== undefined) updateData.phone      = body.phone
                                                              ? body.phone.trim()
                                                              : null;       // allow clearing phone
  if (body.avatar_url !== undefined) updateData.avatar_url = body.avatar_url
                                                              ? body.avatar_url.trim()
                                                              : null;       // allow clearing avatar

  // ── 3. Nothing to update — return current profile unchanged ──────────────────
  if (Object.keys(updateData).length === 0) {
    return existing;
  }

  // ── 4. Persist ────────────────────────────────────────────────────────────────
  await UserModel.updateById(userId, updateData);

  // ── 5. Return fresh row from DB — source of truth, not the patched object ────
  const updated = await UserModel.findById(userId);
  if (!updated) {
    throw new AppError('Profile updated but could not be retrieved.', 500);
  }

  return updated;
}

module.exports = { getProfile, updateProfile };