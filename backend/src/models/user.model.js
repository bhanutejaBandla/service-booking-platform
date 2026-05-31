// User model
/**
 * src/models/user.model.js
 *
 * Data-access layer for the `users` table.
 *
 * Rules for this file:
 *  ✓  Only raw SQL lives here — no business logic, no hashing, no token work.
 *  ✓  Every query uses parameterised placeholders (?) — never string interpolation.
 *  ✓  Functions return plain row objects (or null / undefined).
 *  ✓  Callers decide what to do with the result.
 *  ✗  Never import controllers, services, or middleware from here.
 *
 * Column mapping (DB → JS):
 *   password_hash  — stays as-is; service layer owns the comparison
 *   created_at     — returned as a JS Date object (mysql2 default)
 */

'use strict';

const pool = require('../config/db');

// ─── Column projection — public (no password_hash) ────────────────────────────
const PUBLIC_FIELDS = `
  id,
  name,
  email,
  phone,
  role,
  avatar_url,
  is_active,
  email_verified,
  created_at,
  updated_at
`.trim();

// ─── findByEmail ──────────────────────────────────────────────────────────────

/**
 * Find a user by email address.
 * Includes password_hash — for login comparison ONLY.
 * Never forward this row directly to the client.
 *
 * @param {string} email
 * @returns {Promise<object|null>}
 */
async function findByEmail(email) {
  const sql = `
    SELECT
      id,
      name,
      email,
      password_hash,
      phone,
      role,
      avatar_url,
      is_active,
      email_verified,
      created_at,
      updated_at
    FROM users
    WHERE email = ?
    LIMIT 1
  `;
  const [rows] = await pool.execute(sql, [email]);
  return rows[0] || null;
}

// ─── findById ─────────────────────────────────────────────────────────────────

/**
 * Find a user by primary key — without password_hash.
 * Safe to return directly to the client.
 *
 * @param {number} id
 * @returns {Promise<object|null>}
 */
async function findById(id) {
  const sql = `SELECT ${PUBLIC_FIELDS} FROM users WHERE id = ? LIMIT 1`;
  const [rows] = await pool.execute(sql, [id]);
  return rows[0] || null;
}

// ─── create ───────────────────────────────────────────────────────────────────

/**
 * Insert a new user row and return the new auto-increment ID.
 *
 * @param {{
 *   name:          string,
 *   email:         string,
 *   password_hash: string,
 *   phone?:        string,
 *   role?:         'customer'|'worker'|'admin'
 * }} data
 * @returns {Promise<number>}  insertId of the new user.
 */
async function create(data) {
  const sql = `
    INSERT INTO users (name, email, password_hash, phone, role)
    VALUES (?, ?, ?, ?, ?)
  `;
  const params = [
    data.name,
    data.email,
    data.password_hash,
    data.phone  || null,
    data.role   || 'customer',
  ];
  const [result] = await pool.execute(sql, params);
  return result.insertId;
}

// ─── updateById ───────────────────────────────────────────────────────────────

/**
 * Partially update a user record.
 * Only the keys explicitly passed in `data` are modified.
 *
 * @param {number} id
 * @param {{ name?: string, phone?: string, avatar_url?: string, is_active?: number }} data
 * @returns {Promise<boolean>}  true when at least one row was changed.
 */
async function updateById(id, data) {
  const allowed = ['name', 'phone', 'avatar_url', 'is_active'];
  const fields  = [];
  const values  = [];

  for (const key of allowed) {
    if (Object.prototype.hasOwnProperty.call(data, key)) {
      fields.push(`${key} = ?`);
      values.push(data[key]);
    }
  }

  if (fields.length === 0) return false;

  values.push(id);
  const sql = `UPDATE users SET ${fields.join(', ')} WHERE id = ?`;
  const [result] = await pool.execute(sql, values);
  return result.affectedRows > 0;
}

// ─── existsByEmail ────────────────────────────────────────────────────────────

/**
 * Lightweight check — does a user with this email already exist?
 * Avoids fetching a full row when only existence matters.
 *
 * @param {string} email
 * @returns {Promise<boolean>}
 */
async function existsByEmail(email) {
  const sql = `SELECT 1 FROM users WHERE email = ? LIMIT 1`;
  const [rows] = await pool.execute(sql, [email]);
  return rows.length > 0;
}

module.exports = {
  findByEmail,
  findById,
  create,
  updateById,
  existsByEmail,
};