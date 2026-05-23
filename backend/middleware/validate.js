// backend/middleware/validate.js
// ─────────────────────────────────────────────────────────────────────────────
// Request body validation using express-validator.
//
// WHY VALIDATE BEFORE THE CONTROLLER?
//   Controllers should only contain business logic.  If we mix validation inside
//   the controller, it becomes messy and hard to test.  Middleware-based
//   validation runs before the controller, rejecting bad requests early.
//
// HOW express-validator WORKS:
//   1. You define an array of "check" rules (e.g. body('email').isEmail())
//   2. After they run, validationResult(req) collects all errors
//   3. Our `validate` middleware reads those errors and sends a 400 response
//      if any rule failed — the controller is never called
//
// USAGE in a route file:
//   import { validateRegister, validateLogin, validate } from '../middleware/validate.js'
//   router.post('/register', validateRegister, validate, register)
// ─────────────────────────────────────────────────────────────────────────────
import { body, validationResult } from 'express-validator'

// ── Register validation rules ─────────────────────────────────────────────────
export const validateRegister = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Name must be between 2 and 50 characters'),

  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email address')
    .normalizeEmail(), // Lowercases and removes dots from Gmail addresses

  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
    .matches(/[A-Za-z]/).withMessage('Password must contain at least one letter')
    .matches(/[0-9]/).withMessage('Password must contain at least one number'),
]

// ── Login validation rules ────────────────────────────────────────────────────
export const validateLogin = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email address')
    .normalizeEmail(),

  body('password')
    .notEmpty().withMessage('Password is required'),
]

// ── Validation result checker ─────────────────────────────────────────────────
// This middleware runs AFTER the rule arrays above.
// It reads all collected errors and sends a 400 if any failed.
// If all rules passed, it calls next() to let the request continue.
export const validate = (req, res, next) => {
  const errors = validationResult(req)

  if (!errors.isEmpty()) {
    // Map errors to a clean array of { field, message } objects
    const formattedErrors = errors.array().map((err) => ({
      field: err.path,       // Which field failed (e.g. "email")
      message: err.msg,      // The error message we defined above
    }))

    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formattedErrors,
    })
  }

  next() // All good — pass control to the controller
}

// ── Allowed genre + status values (mirrors Movie schema) ─────────────────────
const GENRES = [
  'Action', 'Adventure', 'Animation', 'Comedy', 'Crime',
  'Documentary', 'Drama', 'Fantasy', 'Horror', 'Mystery',
  'Romance', 'Sci-Fi', 'Thriller', 'Western', 'Other',
]
const STATUSES = ['plan_to_watch', 'watching', 'watched', 'dropped']

// ── Add movie validation rules ────────────────────────────────────────────────
// Used for POST /api/movies — title and genre are required
export const validateAddMovie = [
  body('title')
    .trim()
    .notEmpty().withMessage('Title is required')
    .isLength({ max: 200 }).withMessage('Title cannot exceed 200 characters'),

  body('genre')
    .trim()
    .notEmpty().withMessage('Genre is required')
    .isIn(GENRES).withMessage(`Genre must be one of: ${GENRES.join(', ')}`),

  body('status')
    .optional()
    .isIn(STATUSES).withMessage(`Status must be one of: ${STATUSES.join(', ')}`),

  body('rating')
    .optional({ nullable: true })
    .isFloat({ min: 1, max: 10 }).withMessage('Rating must be a number between 1 and 10'),

  body('releaseYear')
    .optional({ nullable: true })
    .isInt({ min: 1888 }).withMessage('Release year must be after 1888'),

  body('overview')
    .optional().trim()
    .isLength({ max: 1000 }).withMessage('Overview cannot exceed 1000 characters'),

  body('notes')
    .optional().trim()
    .isLength({ max: 500 }).withMessage('Notes cannot exceed 500 characters'),
]

// ── Update movie validation rules ─────────────────────────────────────────────
// Used for PUT /api/movies/:id — ALL fields are optional (partial update)
export const validateUpdateMovie = [
  body('title')
    .optional().trim()
    .notEmpty().withMessage('Title cannot be empty')
    .isLength({ max: 200 }).withMessage('Title cannot exceed 200 characters'),

  body('genre')
    .optional().trim()
    .isIn(GENRES).withMessage(`Genre must be one of: ${GENRES.join(', ')}`),

  body('status')
    .optional()
    .isIn(STATUSES).withMessage(`Status must be one of: ${STATUSES.join(', ')}`),

  body('rating')
    .optional({ nullable: true })
    .isFloat({ min: 1, max: 10 }).withMessage('Rating must be a number between 1 and 10'),

  body('releaseYear')
    .optional({ nullable: true })
    .isInt({ min: 1888 }).withMessage('Release year must be after 1888'),

  body('overview')
    .optional().trim()
    .isLength({ max: 1000 }).withMessage('Overview cannot exceed 1000 characters'),

  body('notes')
    .optional().trim()
    .isLength({ max: 500 }).withMessage('Notes cannot exceed 500 characters'),
]
