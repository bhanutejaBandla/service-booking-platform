/**
 * src/app.js
 *
 * Express application factory.
 *
 * Responsibilities:
 *  1. Create and configure the Express app instance.
 *  2. Register all global middleware in the correct order.
 *  3. Mount all route groups under /api.
 *  4. Register 404 handler and global error handler last.
 *
 * What does NOT live here:
 *  - Server creation (server.js)
 *  - Database connection (config/db.js)
 *  - Environment loading (config/env.js)
 *
 * Middleware order matters:
 *  helmet → cors → rateLimiter → bodyParser → morgan
 *  → routes → notFoundHandler → errorHandler
 */

'use strict';

require('dotenv').config();               // Load .env before anything reads process.env

const express     = require('express');
const helmet      = require('helmet');
const cors        = require('cors');
const morgan      = require('morgan');
const rateLimit   = require('express-rate-limit');

const env         = require('./config/env');
const { notFoundHandler, errorHandler } = require('./middleware/error.middleware');

const app = express();

// ─── 1. Security headers ──────────────────────────────────────────────────────
// helmet sets sensible HTTP headers (X-Frame-Options, CSP, etc.)
app.use(helmet());

// ─── 2. CORS ──────────────────────────────────────────────────────────────────
app.use(cors({
  origin:      env.corsOrigin,
  methods:     ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));

// ─── 3. Rate limiting ─────────────────────────────────────────────────────────
// Applies to all /api/* routes — prevents brute-force and DoS
const limiter = rateLimit({
  windowMs:        env.rateLimit.windowMs,   // default: 15 minutes
  max:             env.rateLimit.max,        // default: 100 requests per window
  standardHeaders: true,                    // Return rate limit info in headers
  legacyHeaders:   false,
  message: {
    success: false,
    message: 'Too many requests. Please try again later.',
    data:    null,
  },
});
app.use('/api', limiter);

// ─── 4. Body parser ───────────────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ─── 5. HTTP request logger ───────────────────────────────────────────────────
// 'dev' format in development, 'combined' (Apache-style) in production
app.use(morgan(env.isDev ? 'dev' : 'combined'));

// ─── 6. Health check ──────────────────────────────────────────────────────────
// Not rate-limited — used by load balancers and monitoring
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is healthy',
    data: {
      environment: env.NODE_ENV,
      timestamp:   new Date().toISOString(),
      uptime:      `${Math.floor(process.uptime())}s`,
    },
  });
});

// ─── 7. API Routes ────────────────────────────────────────────────────────────
// Convention: /api/<resource>  matching API naming from architecture doc.
// Uncomment each line as the corresponding module is built.

const authRoutes    = require('./routes/auth.routes');
const userRoutes    = require('./routes/user.routes');
// const workerRoutes  = require('./routes/worker.routes');
// const serviceRoutes = require('./routes/service.routes');
// const bookingRoutes = require('./routes/booking.routes');
// const paymentRoutes = require('./routes/payment.routes');
// const adminRoutes   = require('./routes/admin.routes');

app.use('/api/auth',     authRoutes);
app.use('/api/users',    userRoutes);
// app.use('/api/workers',  workerRoutes);
// app.use('/api/services', serviceRoutes);
// app.use('/api/bookings', bookingRoutes);
// app.use('/api/payments', paymentRoutes);
// app.use('/api/admin',    adminRoutes);

// ─── 8. 404 handler ───────────────────────────────────────────────────────────
// Catches any request that didn't match a route above
app.use(notFoundHandler);

// ─── 9. Global error handler ──────────────────────────────────────────────────
// Must be last — four-parameter signature (err, req, res, next)
app.use(errorHandler);

module.exports = app;