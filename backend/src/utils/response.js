/**
 * src/utils/response.js
 *
 * Centralised HTTP response helpers.
 *
 * Every API response in this project uses exactly one shape:
 *   { success: boolean, message: string, data: any }
 *
 * This module provides two things:
 *  1. A plain object builder — sendResponse() — for controllers that
 *     need to construct the envelope without sending it yet.
 *  2. Pre-built sender shortcuts — ok(), created(), badRequest(), etc. —
 *     that call res.status().json() in one line.
 *
 * Rules:
 *  - Controllers ONLY call these helpers. No direct res.json() elsewhere.
 *  - The `data` field is always present (null when there is nothing to return).
 *  - HTTP status codes follow RFC 7231 strictly.
 */

'use strict';

// ─── Low-level builder ───────────────────────────────────────────────────────

/**
 * Build the standard envelope object without sending it.
 *
 * @param {boolean} success
 * @param {string}  message
 * @param {*}       [data=null]
 * @returns {{ success: boolean, message: string, data: * }}
 */
function buildResponse(success, message, data = null) {
  return { success, message, data };
}

// ─── Sender shortcuts ────────────────────────────────────────────────────────

/**
 * 200 OK — successful read / generic success
 */
function ok(res, message = 'Success', data = null) {
  return res.status(200).json(buildResponse(true, message, data));
}

/**
 * 201 Created — successful resource creation
 */
function created(res, message = 'Created successfully', data = null) {
  return res.status(201).json(buildResponse(true, message, data));
}

/**
 * 400 Bad Request — client sent invalid data
 */
function badRequest(res, message = 'Bad request', data = null) {
  return res.status(400).json(buildResponse(false, message, data));
}

/**
 * 401 Unauthorized — missing or invalid authentication
 */
function unauthorized(res, message = 'Unauthorized') {
  return res.status(401).json(buildResponse(false, message, null));
}

/**
 * 403 Forbidden — authenticated but not permitted
 */
function forbidden(res, message = 'Forbidden') {
  return res.status(403).json(buildResponse(false, message, null));
}

/**
 * 404 Not Found
 */
function notFound(res, message = 'Resource not found') {
  return res.status(404).json(buildResponse(false, message, null));
}

/**
 * 409 Conflict — duplicate resource, stale update, etc.
 */
function conflict(res, message = 'Conflict', data = null) {
  return res.status(409).json(buildResponse(false, message, data));
}

/**
 * 422 Unprocessable Entity — validation errors with field-level details
 *
 * @param {import('express').Response} res
 * @param {string} message
 * @param {Array<{ field: string, message: string }>} errors
 */
function validationError(res, message = 'Validation failed', errors = []) {
  return res.status(422).json(buildResponse(false, message, { errors }));
}

/**
 * 500 Internal Server Error — unexpected server failure
 * Never expose the raw error in production.
 */
function serverError(res, message = 'Internal server error') {
  return res.status(500).json(buildResponse(false, message, null));
}

module.exports = {
  buildResponse,
  ok,
  created,
  badRequest,
  unauthorized,
  forbidden,
  notFound,
  conflict,
  validationError,
  serverError,
};