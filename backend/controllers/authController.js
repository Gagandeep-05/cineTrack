// backend/controllers/authController.js
// ─────────────────────────────────────────────────────────────────────────────
// Auth controller — business logic for register, login, and getMe.
//
// MVC ROLE OF A CONTROLLER:
//   Model  → knows about the data (User schema, DB queries)
//   View   → the JSON response we send back
//   Controller → sits in the middle: reads req, talks to Model, sends View
//
// ALL functions are async and wrapped in try/catch.
// Errors are forwarded to the global error handler via next(error).
// ─────────────────────────────────────────────────────────────────────────────
import User from '../models/User.js'
import { sendTokenResponse } from '../utils/generateToken.js'

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
// @body    { name, email, password }
//
// FLOW:
//   1. Check if the email is already taken
//   2. Create the user (pre-save hook hashes password automatically)
//   3. Return a JWT token so the user is immediately logged in
// ─────────────────────────────────────────────────────────────────────────────
export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body

    // ── Step 1: Check for existing user ──────────────────────────────────────
    // We do this BEFORE User.create() to return a friendly message.
    // (MongoDB would also catch it via the unique index, but the error
    //  message from code 11000 is less clear — our errorHandler handles it
    //  too, but this gives a nicer message.)
    const existingUser = await User.findOne({ email })
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email already exists. Please log in.',
      })
    }

    // ── Step 2: Create the user ───────────────────────────────────────────────
    // User.create() = new User({...}).save()
    // The pre-save hook in User.js will bcrypt-hash the password automatically
    // before the document is written to MongoDB.
    const user = await User.create({ name, email, password })

    // ── Step 3: Respond with JWT ──────────────────────────────────────────────
    // Status 201 = Created (something new was made in the DB)
    sendTokenResponse(res, 201, user)

  } catch (error) {
    next(error) // → errorHandler middleware
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Login an existing user
// @route   POST /api/auth/login
// @access  Public
// @body    { email, password }
//
// FLOW:
//   1. Find user by email (explicitly select +password since it's excluded by default)
//   2. Check if user exists
//   3. Compare entered password with the stored bcrypt hash
//   4. Return a JWT token
// ─────────────────────────────────────────────────────────────────────────────
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body

    // ── Step 1: Find user + include password field ────────────────────────────
    // The password field has `select: false` in the schema, so we must
    // explicitly ask for it with .select('+password')
    const user = await User.findOne({ email }).select('+password')

    // ── Step 2: Check user exists ─────────────────────────────────────────────
    if (!user) {
      // Use a GENERIC message — don't reveal whether the email exists
      // "Invalid email or password" is safer than "Email not found"
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      })
    }

    // ── Step 3: Compare passwords ─────────────────────────────────────────────
    // user.comparePassword() is the instance method we defined on the schema.
    // It calls bcrypt.compare(candidatePassword, this.password) internally.
    const isMatch = await user.comparePassword(password)

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      })
    }

    // ── Step 4: Respond with JWT ──────────────────────────────────────────────
    // Status 200 = OK (user existed, we're returning data)
    sendTokenResponse(res, 200, user)

  } catch (error) {
    next(error)
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get the currently logged-in user's profile
// @route   GET /api/auth/me
// @access  Private (requires JWT via protect middleware)
//
// By the time this runs, protect middleware has already:
//   • Verified the JWT
//   • Fetched the user from the DB
//   • Attached it to req.user
// So we just return req.user directly.
// ─────────────────────────────────────────────────────────────────────────────
export const getMe = async (req, res, next) => {
  try {
    // req.user was attached by the protect middleware — no extra DB query needed
    res.status(200).json({
      success: true,
      data: req.user,
    })
  } catch (error) {
    next(error)
  }
}
