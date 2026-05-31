/**
 * server.js
 *
 * Application entry point.
 *
 * Responsibilities:
 *  1. Load environment variables (.env).
 *  2. Verify database connectivity before accepting traffic.
 *  3. Start the HTTP server.
 *  4. Handle graceful shutdown on SIGTERM / SIGINT so in-flight
 *     requests complete before the process exits.
 *
 * This file deliberately contains zero business logic — it only
 * wires together the app and the infrastructure.
 */

'use strict';

require('dotenv').config();

const app                = require('./src/app');
const env                = require('./src/config/env');
const { testConnection } = require('./src/config/db');

// ─── Bootstrap ───────────────────────────────────────────────────────────────

async function bootstrap() {
  // 1. Verify database is reachable before the server opens its port.
  //    If this throws, the process exits — better to fail loudly here
  //    than to silently serve 500s for every request.
  await testConnection();

  // 2. Start HTTP server
  const server = app.listen(env.PORT, () => {
    console.log('');
    console.log('╔══════════════════════════════════════════════╗');
    console.log('║   Service Booking Platform — API Server      ║');
    console.log('╠══════════════════════════════════════════════╣');
    console.log(`║  Status  : Running                           ║`);
    console.log(`║  Port    : ${String(env.PORT).padEnd(34)}║`);
    console.log(`║  Env     : ${String(env.NODE_ENV).padEnd(34)}║`);
    console.log(`║  Health  : http://localhost:${env.PORT}/health   ║`);
    console.log('╚══════════════════════════════════════════════╝');
    console.log('');
  });

  // 3. Graceful shutdown helpers
  function gracefulShutdown(signal) {
    console.log(`\n[server] ${signal} received — shutting down gracefully...`);

    server.close((err) => {
      if (err) {
        console.error('[server] Error during shutdown:', err.message);
        process.exit(1);
      }
      console.log('[server] HTTP server closed.');
      console.log('[server] Goodbye.');
      process.exit(0);
    });

    // Force-exit if shutdown takes too long (e.g., hung DB queries)
    setTimeout(() => {
      console.error('[server] Forced shutdown after timeout.');
      process.exit(1);
    }, 10_000);
  }

  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.on('SIGINT',  () => gracefulShutdown('SIGINT'));

  // 4. Catch unhandled promise rejections (programmer errors)
  process.on('unhandledRejection', (reason) => {
    console.error('[server] Unhandled Promise Rejection:', reason);
    // In production, exit and let the process manager restart
    if (env.isProd) process.exit(1);
  });

  // 5. Catch uncaught synchronous exceptions
  process.on('uncaughtException', (err) => {
    console.error('[server] Uncaught Exception:', err.message);
    process.exit(1);
  });
}

bootstrap().catch((err) => {
  console.error('[server] Failed to start:', err.message);
  process.exit(1);
});