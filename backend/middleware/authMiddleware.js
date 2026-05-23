// backend/middleware/authMiddleware.js
// ─────────────────────────────────────────────────────────────────────────────
// JWT protect middleware — guards every private route.
//
// HOW PROTECTED ROUTES WORK (end-to-end):
//
//   [Frontend]                       [Backend]
//      │                                 │
//      │  1. User logs in                │
//      │ ──POST /api/auth/login────────► │ 2. Verify credentials
//      │ ◄── { token: "eyJ..." }──────── │ 3. Sign + send JWT
//      │                                 │
//      │  4. Store token in localStorage │
//      │                                 │
//      │  5. Request protected resource  │
//      │ ──GET /api/movies───────────── ► │
//      │    Authorization: Bearer eyJ... │ 6. protect() reads header
//      │                                 │ 7. jwt.verify() checks signature
//      │                                 │ 8. DB lookup → attach to req.user
//      │ ◄── { movies: [...] }────────── │ 9. Controller runs, returns data
//      │                                 │
//
// WHAT protect() DOES STEP BY STEP:
//   1. Reads the Authorization header: "Bearer <token>"
//   2. Extracts the token string (splits on space, takes index [1])
//   3. Calls jwt.verify(token, JWT_SECRET) — throws if expired or tampered
//   4. Extracts the user id from the decoded payload
//   5. Queries the DB for that user (ensures user still exists)
//   6. Attaches the user document to req.user
//   7. Calls next() → the protected controller runs
//
// IF ANYTHING GOES WRONG (no token, bad token, expired, user deleted):
//   Returns 401 Unauthorized — the controller is never reached.
// ─────────────────────────────────────────────────────────────────────────────
import jwt from 'jsonwebtoken'
import User from '../models/User.js'

const protect = async (req, res, next) => {
  let token

  // ── Step 1: Extract token from Authorization header ───────────────────────
  // Expected header format: "Authorization: Bearer eyJhbGciOiJIUzI1NiJ9..."
  const authHeader = req.headers.authorization

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1] // Extract the part after "Bearer "
  }

  // ── Step 2: Reject if no token ────────────────────────────────────────────
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorised — no token provided. Please log in.',
    })
  }

  try {
    // ── Step 3: Verify token signature + expiry ──────────────────────────────
    // jwt.verify() will throw if:
    //   • The signature doesn't match (tampered payload)
    //   • The token has expired (iat + expiresIn < now)
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    // decoded = { id: '64abc...', iat: 1690000000, exp: 1690604800 }

    // ── Step 4: Fetch user from DB ───────────────────────────────────────────
    // We re-fetch from DB (not just trust the token) to handle:
    //   • Deleted accounts — token exists but user is gone
    //   • Future: revoked tokens / banned users
    const user = await User.findById(decoded.id).select('-password')
    // .select('-password') = exclude password hash from the result (extra safety)

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Not authorised — the user belonging to this token no longer exists.',
      })
    }

    // ── Step 5: Attach user to the request ───────────────────────────────────
    // All downstream controllers can now access req.user._id, req.user.email, etc.
    req.user = user

    next() // ✅ Token valid, user found — continue to the controller

  } catch (error) {
    // jwt.verify() threw — handle specific JWT error types
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Session expired — please log in again.',
      })
    }
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token — please log in again.',
      })
    }

    // Unexpected error — pass to global error handler
    next(error)
  }
}

export default protect
