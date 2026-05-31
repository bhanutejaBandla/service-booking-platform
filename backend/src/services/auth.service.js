/**
 * src/services/auth.service.js
 *
 * Business logic layer for authentication.
 *
 * This layer sits between the controller and the model.
 * It owns all decisions:
 *  — Is this email already taken?
 *  — Hash the password before storing.
 *  — Verify the password matches the stored hash.
 *  — Is the account active / not suspended?
 *  — Which fields go into the JWT payload?
 *  — What does the client get back?
 *
 * Rules:
 *  ✓  Call model functions for all DB operations.
 *  ✓  Call utils (hash, jwt) for cryptographic work.
 *  ✓  Throw AppError for expected failures — controller does NOT need try/catch.
 *  ✗  Never call res.json() or access req/res — that belongs in the controller.
 *  ✗  Never write raw SQL here.
 */

'use strict';

const UserModel  = require('../models/user.model');
const { hashPassword, comparePassword } = require('../utils/hash');
const { signToken }                     = require('../utils/jwt');
const { AppError }                      = require('../middleware/error.middleware');

// ─── register ─────────────────────────────────────────────────────────────────

/**
 * Register a new customer account.
 *
 * Flow:
 *  1. Check email uniqueness              → 409 if taken
 *  2. Hash the plain-text password        → bcrypt
 *  3. Insert the new user row             → DB
 *  4. Fetch the newly created public row  → no password_hash
 *  5. Sign a JWT                          → token
 *  6. Return { user, token }              → controller
 *
 * @param {{
 *   name:      string,
 *   email:     string,
 *   password:  string,
 *   phone?:    string
 * }} data
 * @returns {Promise<{ user: object, token: string }>}
 */
async function register(data) {
  const { name, email, password, phone } = data;

  // ── 1. Email uniqueness ──────────────────────────────────────────────────────
  const taken = await UserModel.existsByEmail(email);
  if (taken) {
    throw new AppError('An account with this email already exists.', 409);
  }

  // ── 2. Hash password ──────────────────────────────────────────────────────────
  const password_hash = await hashPassword(password);

  // ── 3. Persist ────────────────────────────────────────────────────────────────
  const newUserId = await UserModel.create({
    name,
    email,
    password_hash,
    phone: phone || null,
    role: 'customer',           // Registration always creates a customer account.
  });                           // Workers and admins are created through separate flows.

  // ── 4. Fetch the public row (no password_hash) ────────────────────────────────
  const user = await UserModel.findById(newUserId);
  if (!user) {
    // Should never happen — defensive guard after a successful INSERT
    throw new AppError('Registration succeeded but user could not be retrieved.', 500);
  }

  // ── 5. Issue JWT ──────────────────────────────────────────────────────────────
  const token = signToken({
    id:    user.id,
    email: user.email,
    role:  user.role,
  });

  // ── 6. Return ─────────────────────────────────────────────────────────────────
  return { user, token };
}

// ─── login ────────────────────────────────────────────────────────────────────

/**
 * Authenticate a user with email + password.
 *
 * Flow:
 *  1. Look up user by email              → 401 if not found (never reveal "wrong email")
 *  2. Check account is active            → 403 if suspended
 *  3. Compare plain password to hash     → 401 if mismatch
 *  4. Strip password_hash from row       → never expose it to caller
 *  5. Sign a JWT                         → token
 *  6. Return { user, token }             → controller
 *
 * Security note: steps 1 and 3 intentionally return the SAME error message.
 * Distinguishing "email not found" from "wrong password" leaks account
 * existence information to an attacker (user enumeration).
 *
 * @param {{ email: string, password: string }} data
 * @returns {Promise<{ user: object, token: string }>}
 */
async function login(data) {
  const { email, password } = data;

  // ── 1. Load full row (includes password_hash) ─────────────────────────────────
  const userRow = await UserModel.findByEmail(email);
  if (!userRow) {
    throw new AppError('Invalid email or password.', 401);
  }

  // ── 2. Account status check ───────────────────────────────────────────────────
  if (!userRow.is_active) {
    throw new AppError(
      'Your account has been suspended. Please contact support.',
      403
    );
  }

  // ── 3. Password verification ──────────────────────────────────────────────────
  const passwordMatches = await comparePassword(password, userRow.password_hash);
  if (!passwordMatches) {
    throw new AppError('Invalid email or password.', 401);
  }

  // ── 4. Remove password_hash before passing the object further ─────────────────
  // Destructure it out — the rest is safe to return.
  const { password_hash, ...user } = userRow;  // eslint-disable-line no-unused-vars

  // ── 5. Issue JWT ──────────────────────────────────────────────────────────────
  const token = signToken({
    id:    user.id,
    email: user.email,
    role:  user.role,
  });

  // ── 6. Return ─────────────────────────────────────────────────────────────────
  return { user, token };
}

module.exports = { register, login };