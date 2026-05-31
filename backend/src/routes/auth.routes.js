/**
 * src/routes/auth.routes.js
 *
 * Route definitions for the /api/auth namespace.
 *
 * Each route follows this pattern:
 *   HTTP method + path
 *   → validation schema (express-validator chains)
 *   → validate middleware (reads errors, returns 422 or calls next)
 *   → controller handler
 *
 * No business logic lives here. No DB calls. No JWT work.
 * This file is solely responsible for: matching URLs, validating
 * raw input, and delegating to the controller.
 *
 * Mounted in app.js as:
 *   app.use('/api/auth', authRoutes);
 *
 * Resulting endpoints:
 *   POST /api/auth/register
 *   POST /api/auth/login
 */

'use strict';

const { Router } = require('express');
const { body }   = require('express-validator');

const { validate }  = require('../middleware/validate.middleware');
const AuthController = require('../controllers/auth.controller');

const router = Router();

// ─── Validation schemas ───────────────────────────────────────────────────────

/**
 * registerSchema
 * Validates all fields for POST /api/auth/register.
 *
 * Rules:
 *  name      — required, 2–100 chars, letters/spaces/hyphens/apostrophes only
 *  email     — required, must be a valid email, normalised to lowercase
 *  password  — required, min 8 chars, must contain at least one letter and one number
 *  phone     — optional, 7–15 digit string (E.164-ish, without + prefix check)
 */
const registerSchema = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required.')
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters.')
    .matches(/^[a-zA-Z\s'\-]+$/)
    .withMessage('Name may only contain letters, spaces, hyphens, and apostrophes.'),

  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required.')
    .isEmail()
    .withMessage('Must be a valid email address.')
    .normalizeEmail()                       // lowercases, removes dots from Gmail, etc.
    .isLength({ max: 191 })
    .withMessage('Email must not exceed 191 characters.'),

  body('password')
    .notEmpty()
    .withMessage('Password is required.')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters.')
    .isLength({ max: 72 })
    .withMessage('Password must not exceed 72 characters.')   // bcrypt silently truncates at 72
    .matches(/^(?=.*[A-Za-z])(?=.*\d).+$/)
    .withMessage('Password must contain at least one letter and one number.'),

  body('phone')
    .optional({ nullable: true, checkFalsy: true })
    .trim()
    .matches(/^\d{7,15}$/)
    .withMessage('Phone must be 7–15 digits with no spaces or symbols.'),
];

/**
 * loginSchema
 * Validates fields for POST /api/auth/login.
 *
 * Deliberately minimal — do not reveal which field is wrong
 * to avoid leaking account existence through validation errors.
 */
const loginSchema = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required.')
    .isEmail()
    .withMessage('Must be a valid email address.')
    .normalizeEmail(),

  body('password')
    .notEmpty()
    .withMessage('Password is required.'),
];

// ─── Routes ───────────────────────────────────────────────────────────────────

/**
 * POST /api/auth/register
 * Public — no authentication required.
 */
router.post(
  '/register',
  registerSchema,   // 1. Run validation chains
  validate,         // 2. Check results — returns 422 on failure
  AuthController.register  // 3. Call controller
);

/**
 * POST /api/auth/login
 * Public — no authentication required.
 */
router.post(
  '/login',
  loginSchema,
  validate,
  AuthController.login
);

module.exports = router;