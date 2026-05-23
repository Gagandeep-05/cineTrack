// backend/utils/generateToken.js
// ─────────────────────────────────────────────────────────────────────────────
// JWT token generation and response helper.
//
// WHAT IS A JWT?
//   JSON Web Token — a signed string made of three Base64-encoded parts:
//
//   Header.Payload.Signature
//   ───────────────────────
//   eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9   ← Header  (algorithm + type)
//   .eyJpZCI6IjY0YWJjZCIsImlhdCI6MTY5MDAwfQ  ← Payload (data you put inside)
//   .SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c ← Signature (tamper-proof seal)
//
// The SIGNATURE is created by HMAC-SHA256(header + "." + payload, JWT_SECRET).
// If anyone changes even one character of the payload, the signature won't match
// and jwt.verify() will throw an error.  This is how we detect tampering.
//
// WHAT GOES INSIDE THE PAYLOAD?
//   We put the user's MongoDB _id.  That's enough to look up the full user from
//   the DB in the protect middleware.  Never put passwords inside JWTs.
//
// HOW THE FLOW WORKS:
//   1. User logs in → backend creates token with user._id → sends to frontend
//   2. Frontend stores token (localStorage) → sends in Authorization header
//   3. Backend's protect middleware verifies token → attaches user to req.user
//   4. Controller can now trust req.user._id is the logged-in user
// ─────────────────────────────────────────────────────────────────────────────
import jwt from 'jsonwebtoken'

/**
 * Signs a JWT containing the user's MongoDB _id.
 *
 * @param {string} userId  — The user's _id from MongoDB
 * @returns {string}       — Signed JWT string
 */
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },            // Payload — what we encode inside the token
    process.env.JWT_SECRET,    // Secret key — used to sign + verify
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' } // Token lifetime
  )
}

/**
 * Sends a standardised auth response with the JWT token.
 * Keeps all controller responses consistent.
 *
 * @param {object}   res        — Express response object
 * @param {number}   statusCode — HTTP status code (200 or 201)
 * @param {object}   user       — User document from MongoDB
 */
export const sendTokenResponse = (res, statusCode, user) => {
  const token = generateToken(user._id)

  res.status(statusCode).json({
    success: true,
    token,                // Frontend stores this and sends it in every request
    data: {
      _id: user._id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      createdAt: user.createdAt,
    },
  })
}

export default generateToken
