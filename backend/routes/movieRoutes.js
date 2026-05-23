// backend/routes/movieRoutes.js
// ─────────────────────────────────────────────────────────────────────────────
// Express Router for /api/movies endpoints.
//
// ROUTE TABLE:
//   GET    /api/movies           → getMovies  (list + search + filter)
//   POST   /api/movies           → addMovie
//   GET    /api/movies/stats     → getMovieStats
//   GET    /api/movies/:id       → getMovie   (single)
//   PUT    /api/movies/:id       → updateMovie
//   DELETE /api/movies/:id       → deleteMovie
//
// ⚠️ ORDER MATTERS for /stats vs /:id:
//   Express matches routes top-to-bottom.
//   "/api/movies/stats" MUST be registered BEFORE "/api/movies/:id"
//   otherwise Express treats "stats" as an :id param value.
// ─────────────────────────────────────────────────────────────────────────────
import { Router } from 'express'
import {
  getMovies,
  getMovie,
  addMovie,
  updateMovie,
  deleteMovie,
  getMovieStats,
} from '../controllers/movieController.js'
import protect from '../middleware/authMiddleware.js'
import {
  validateAddMovie,
  validateUpdateMovie,
  validate,
} from '../middleware/validate.js'

const router = Router()

// All movie routes require a valid JWT — apply protect to everything
// (instead of repeating protect on every route, we use router.use)
router.use(protect)

// ── Collection routes ─────────────────────────────────────────────────────────
router
  .route('/')
  .get(getMovies)                               // GET  /api/movies
  .post(validateAddMovie, validate, addMovie)   // POST /api/movies

// ── Stats route (must be BEFORE /:id) ────────────────────────────────────────
router.get('/stats', getMovieStats)             // GET  /api/movies/stats

// ── Single resource routes ────────────────────────────────────────────────────
router
  .route('/:id')
  .get(getMovie)                                             // GET    /api/movies/:id
  .put(validateUpdateMovie, validate, updateMovie)           // PUT    /api/movies/:id
  .delete(deleteMovie)                                       // DELETE /api/movies/:id

export default router
