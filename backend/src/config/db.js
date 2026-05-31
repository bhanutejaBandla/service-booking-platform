/**
 * src/config/db.js
 *
 * MySQL connection pool using mysql2/promise.
 *
 * Why a pool?  Opening a new TCP connection for every HTTP request is
 * expensive (~50–150 ms).  A pool keeps N connections open and hands
 * them out to concurrent requests, returning them when done.
 *
 * Usage anywhere in the codebase:
 *   const pool = require('../config/db');
 *   const [rows] = await pool.execute('SELECT * FROM users WHERE id = ?', [id]);
 */

'use strict';

const mysql = require('mysql2/promise');
const env   = require('./env');

const pool = mysql.createPool({
  host:               env.db.host,
  port:               env.db.port,
  user:               env.db.user,
  password:           env.db.password,
  database:           env.db.name,
  connectionLimit:    env.db.connectionLimit,

  // Return JS Date objects instead of strings for DATETIME columns
  dateStrings:        false,

  // Automatically convert column names to camelCase? No — we handle that
  // in the model layer so SQL stays explicit.
  // namedPlaceholders: false,

  // Keep idle connections alive (ping every 30 s to prevent firewall drops)
  enableKeepAlive:    true,
  keepAliveInitialDelay: 30000,

  // If all connections are busy, wait up to 30 s before throwing
  waitForConnections: true,
  queueLimit:         0,

  // Strictest SQL mode — matches our schema CREATE TABLE settings
  timezone:           '+00:00',
});

/**
 * testConnection
 * Called once at startup to verify credentials and DB reachability.
 * Throws on failure so the process does not start in a broken state.
 */
async function testConnection() {
  let conn;
  try {
    conn = await pool.getConnection();
    await conn.ping();
    console.log(
      `✓  MySQL connected  [host=${env.db.host}  db=${env.db.name}  pool=${env.db.connectionLimit}]`
    );
  } finally {
    if (conn) conn.release();
  }
}

module.exports = pool;
module.exports.testConnection = testConnection;