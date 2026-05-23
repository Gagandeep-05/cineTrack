// backend/server.js
// ─────────────────────────────────────────────────────────────────────────────
// Express application entry point.
//
// ORDER MATTERS in Express:
//   1. Load env vars first (dotenv)
//   2. Connect to the database
//   3. Create the Express app
//   4. Register global middleware (CORS, JSON parser)
//   5. Mount route handlers
//   6. Register the error handler LAST
//   7. Start listening on the port
// ─────────────────────────────────────────────────────────────────────────────
import 'dotenv/config'          // Loads .env into process.env — must be FIRST
import express from 'express'
import cors from 'cors'
import connectDB from './config/db.js'
import authRoutes from './routes/authRoutes.js'
import movieRoutes from './routes/movieRoutes.js'
import errorHandler from './middleware/errorHandler.js'

// ── 1. Connect to MongoDB ────────────────────────────────────────────────────
connectDB()

// ── 2. Create Express app ────────────────────────────────────────────────────
const app = express()

// ── 3. Global Middleware ─────────────────────────────────────────────────────

// CORS — allows the React frontend to call this API.
// In production, set CLIENT_URL in .env to your deployed frontend URL.
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,          // Allows cookies / auth headers cross-origin
  }),
)

// Parse incoming JSON request bodies (req.body)
app.use(express.json())

// Parse URL-encoded form data (not commonly needed in APIs, but good to have)
app.use(express.urlencoded({ extended: true }))

// ── 4. Health-check route ────────────────────────────────────────────────────
// Useful for deployment platforms (Render, Railway) to verify the server is up
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: '🎬 CineTrack API is running',
    environment: process.env.NODE_ENV,
  })
})

// ── 5. Mount Routers ─────────────────────────────────────────────────────────
// All routes in authRoutes are prefixed with /api/auth
app.use('/api/auth', authRoutes)

// All routes in movieRoutes are prefixed with /api/movies
app.use('/api/movies', movieRoutes)

// ── 6. Global Error Handler (must be AFTER all routes) ───────────────────────
app.use(errorHandler)

// ── 7. Start server ──────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`🚀 Server running in ${process.env.NODE_ENV} mode on port ${PORT}`)
  console.log(`📡 Health check: http://localhost:${PORT}/api/health`)
})
