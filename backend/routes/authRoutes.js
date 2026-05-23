// backend/routes/authRoutes.js
// ─────────────────────────────────────────────────────────────────────────────
// Express Router for /api/auth endpoints.
//
// MIDDLEWARE CHAIN for POST /register:
//   validateRegister  →  validate  →  register
//        ↑                   ↑             ↑
//   Run rules         Check for        Business logic
//   (collect errors)  any errors       (create user,
//                     (send 400        return JWT)
//                     if any)
//
// This layered approach means the controller only runs when the request is
// already proven to be valid — clean separation of concerns.
// ─────────────────────────────────────────────────────────────────────────────
import { Router } from 'express'
import { register, login, getMe } from '../controllers/authController.js'
import protect from '../middleware/authMiddleware.js'
import { validateRegister, validateLogin, validate } from '../middleware/validate.js'

const router = Router()

// POST /api/auth/register — Public
// Chain: run rules → check results → controller
router.post('/register', validateRegister, validate, register)

// POST /api/auth/login — Public
router.post('/login', validateLogin, validate, login)

// GET /api/auth/me — Private (must have valid JWT)
router.get('/me', protect, getMe)

export default router
