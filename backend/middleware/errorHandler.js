// backend/middleware/errorHandler.js
// ─────────────────────────────────────────────────────────────────────────────
// Global Express error-handling middleware.
//
// HOW IT WORKS:
//   Express recognises error-handling middleware by its 4-argument signature:
//   (err, req, res, next).  It must be registered AFTER all routes in server.js.
//
//   Any controller can trigger it by calling next(error) — or by throwing
//   inside an async function wrapped with a try/catch that calls next(error).
//
// SPECIAL MONGOOSE ERRORS WE HANDLE:
//   • CastError        — Invalid MongoDB ObjectId (e.g. /api/movies/not-an-id)
//   • 11000 (duplicate key) — Registering with an email already in the DB
//   • ValidationError  — Mongoose schema validation failed
// ─────────────────────────────────────────────────────────────────────────────

const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500
  let message = err.message || 'Internal Server Error'

  // ── Mongoose: Invalid ObjectId ─────────────────────────────────────────────
  // Happens when a route receives an ID that isn't a valid 24-char hex string.
  // Example: GET /api/movies/abc → CastError
  if (err.name === 'CastError') {
    statusCode = 404
    message = `Resource not found with id: ${err.value}`
  }

  // ── MongoDB: Duplicate key error ──────────────────────────────────────────
  // Happens when trying to register with an email that already exists.
  // MongoDB error code 11000 = duplicate key violation.
  if (err.code === 11000) {
    statusCode = 400
    const field = Object.keys(err.keyValue)[0] // e.g. "email"
    message = `An account with that ${field} already exists.`
  }

  // ── Mongoose: Schema validation error ─────────────────────────────────────
  // Happens when .save() fails because a required field is missing or invalid.
  if (err.name === 'ValidationError') {
    statusCode = 400
    // Collect all validation messages into one string
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join('. ')
  }

  // ── JWT errors (fallback — prefer handling in authMiddleware) ─────────────
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401
    message = 'Invalid token. Please log in again.'
  }
  if (err.name === 'TokenExpiredError') {
    statusCode = 401
    message = 'Session expired. Please log in again.'
  }

  res.status(statusCode).json({
    success: false,
    message,
    // Stack trace is only shown in development — never expose in production
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  })
}

export default errorHandler
