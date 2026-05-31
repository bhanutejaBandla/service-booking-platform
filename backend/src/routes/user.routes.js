/**
 * src/routes/user.routes.js
 *
 * Route definitions for the /api/users namespace.
 *
 * All routes here require authentication.
 * The authenticate middleware runs before every handler —
 * unauthenticated requests are rejected with 401 before
 * reaching the controller.
 *
 * Route chain pattern:
 *   authenticate          ← verify JWT, set req.user
 *   → [validation schema] ← express-validator chains (PUT only)
 *   → validate            ← check results, 422 on failure
 *   → controller          ← call service, send response
 *
 * Mounted in app.js as:
 *   app.use('/api/users', userRoutes);
 *
 * Resulting endpoints:
 *   GET  /api/users/profile
 *   PUT  /api/users/profile
 */

'use strict';

const { Router } = require('express');
const { body }   = require('express-validator');

const { authenticate }  = require('../middleware/auth.middleware');
const { validate }      = require('../middleware/validate.middleware');
const UserController    = require('../controllers/user.controller');

const router = Router();

// ─── Validation schema — PUT /api/users/profile ───────────────────────────────

/**
 * updateProfileSchema
 *
 * All fields are optional — the client may update one or all three.
 * Sending no recognised fields is valid (service returns current profile).
 *
 * Blocked fields: if the client sends `email`, `password`, `role`, or
 * `is_active` they are silently stripped by the service — we add explicit
 * guards here to give clear, actionable error messages instead of silence.
 */
const updateProfileSchema = [

  // ── name ──────────────────────────────────────────────────────────────────
  body('name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Name cannot be an empty string.')
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters.')
    .matches(/^[a-zA-Z\s'\-]+$/)
    .withMessage('Name may only contain letters, spaces, hyphens, and apostrophes.'),

  // ── phone ─────────────────────────────────────────────────────────────────
  body('phone')
    .optional({ nullable: true, checkFalsy: true })
    .trim()
    .matches(/^\d{7,15}$/)
    .withMessage('Phone must be 7–15 digits with no spaces or symbols.'),

  // ── avatar_url ────────────────────────────────────────────────────────────
  body('avatar_url')
    .optional({ nullable: true, checkFalsy: true })
    .trim()
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('Avatar URL must be a valid http or https URL.')
    .isLength({ max: 500 })
    .withMessage('Avatar URL must not exceed 500 characters.'),

  // ── blocked fields — explicit rejection with helpful messages ─────────────
  body('email')
    .not().exists()
    .withMessage('Email cannot be changed via this endpoint.'),

  body('password')
    .not().exists()
    .withMessage('Password cannot be changed via this endpoint.'),

  body('role')
    .not().exists()
    .withMessage('Role cannot be changed via this endpoint.'),

  body('is_active')
    .not().exists()
    .withMessage('Account status cannot be changed via this endpoint.'),
];

// ─── Routes ───────────────────────────────────────────────────────────────────

/**
 * GET /api/users/profile
 * Requires: valid JWT in Authorization header
 * Returns:  public profile of the authenticated user
 */
router.get(
  '/profile',
  authenticate,
  UserController.getProfile
);

/**
 * PUT /api/users/profile
 * Requires: valid JWT in Authorization header
 * Body:      { name?, phone?, avatar_url? }
 * Returns:   full updated public profile
 */
router.put(
  '/profile',
  authenticate,
  updateProfileSchema,
  validate,
  UserController.updateProfile
);

module.exports = router;