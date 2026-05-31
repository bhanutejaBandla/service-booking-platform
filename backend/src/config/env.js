/**
 * src/config/env.js
 *
 * Centralised environment configuration.
 * All process.env reads happen here — never elsewhere in the codebase.
 * Fails fast at startup if a required variable is missing.
 */

'use strict';

const requiredVars = [
  'DB_HOST',
  'DB_USER',
  'DB_PASSWORD',
  'DB_NAME',
  'JWT_SECRET',
];

function validateEnv() {
  const missing = requiredVars.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}\n` +
      'Copy .env.example to .env and fill in all values.'
    );
  }
}

validateEnv();

const env = {
  // ── Server ──────────────────────────────────
  NODE_ENV:    process.env.NODE_ENV    || 'development',
  PORT:        parseInt(process.env.PORT || '5000', 10),
  isDev:       (process.env.NODE_ENV   || 'development') === 'development',
  isProd:       process.env.NODE_ENV   === 'production',

  // ── Database ────────────────────────────────
  db: {
    host:            process.env.DB_HOST,
    port:            parseInt(process.env.DB_PORT || '3306', 10),
    user:            process.env.DB_USER,
    password:        process.env.DB_PASSWORD,
    name:            process.env.DB_NAME,
    connectionLimit: parseInt(process.env.DB_CONNECTION_LIMIT || '10', 10),
  },

  // ── JWT ─────────────────────────────────────
  jwt: {
    secret:    process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },

  // ── Bcrypt ──────────────────────────────────
  bcrypt: {
    saltRounds: parseInt(process.env.BCRYPT_SALT_ROUNDS || '12', 10),
  },

  // ── CORS ────────────────────────────────────
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',

  // ── Rate Limiting ───────────────────────────
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10),
    max:      parseInt(process.env.RATE_LIMIT_MAX || '100', 10),
  },
};

module.exports = env;