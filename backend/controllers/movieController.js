// backend/controllers/movieController.js
// ─────────────────────────────────────────────────────────────────────────────
// Movie CRUD controller — all operations are user-scoped.
//
// WHAT IS CRUD?
// ─────────────────────────────────────────────────────────────────────────────
// CRUD = Create, Read, Update, Delete — the four fundamental database operations:
//
//   Operation │ HTTP Method │ Route              │ What it does
//   ──────────┼─────────────┼────────────────────┼────────────────────────────
//   Create    │ POST        │ /api/movies         │ Add a new movie
//   Read      │ GET         │ /api/movies         │ Get all movies (+ filter)
//   Update    │ PUT         │ /api/movies/:id     │ Edit a movie
//   Delete    │ DELETE      │ /api/movies/:id     │ Remove a movie
//
// HOW userId (user field) KEEPS DATA ISOLATED:
// ─────────────────────────────────────────────────────────────────────────────
// Every query adds `user: req.user._id` as a filter condition.
// This means:
//   • Alice can only see HER movies     (Movie.find({ user: alice._id }))
//   • Bob  can only edit HIS movies     (Movie.findOne({ _id, user: bob._id }))
//   • Even if Bob knows Alice's movie ID, he CANNOT read/edit/delete it
//     because his userId won't match
//
// This is called "ownership check" or "row-level security" in SQL terms.
// ─────────────────────────────────────────────────────────────────────────────
import Movie from '../models/Movie.js'

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get all movies for the logged-in user
// @route   GET /api/movies
// @access  Private
//
// SUPPORTED QUERY PARAMS:
//   ?status=watched          Filter by watch status
//   ?genre=Action            Filter by genre
//   ?search=inception        Search by title (case-insensitive, partial match)
//   ?sortBy=createdAt        Sort field (createdAt | rating | title)
//   ?order=desc              Sort direction (asc | desc)
//   ?page=1&limit=10         Pagination
//
// EXAMPLE:
//   GET /api/movies?status=watched&search=dark&sortBy=rating&order=desc&page=1&limit=5
// ─────────────────────────────────────────────────────────────────────────────
export const getMovies = async (req, res, next) => {
  try {
    const { status, genre, search, sortBy = 'createdAt', order = 'desc', page = 1, limit = 20 } = req.query

    // ── Step 1: Build the filter object ──────────────────────────────────────
    // Always scope to the logged-in user — this is non-negotiable
    const filter = { user: req.user._id }

    // Optional: filter by status
    if (status) {
      filter.status = status
    }

    // Optional: filter by genre
    if (genre) {
      filter.genre = genre
    }

    // Optional: search by title using a regex (case-insensitive partial match)
    // e.g. search=dark matches "The Dark Knight", "Darko", "In the Dark"
    // $regex is MongoDB's equivalent of SQL LIKE '%dark%'
    // $options: 'i' means case-insensitive
    if (search) {
      filter.title = { $regex: search, $options: 'i' }
    }

    // ── Step 2: Build sort object ─────────────────────────────────────────────
    // Mongoose sort: { fieldName: 1 } = ascending, { fieldName: -1 } = descending
    const allowedSortFields = ['createdAt', 'updatedAt', 'rating', 'title', 'releaseYear']
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt'
    const sortOrder = order === 'asc' ? 1 : -1
    const sortObj = { [sortField]: sortOrder }

    // ── Step 3: Pagination ────────────────────────────────────────────────────
    // skip = how many documents to skip (for page 2 with 10/page → skip 10)
    const pageNum = Math.max(1, parseInt(page))
    const limitNum = Math.min(100, Math.max(1, parseInt(limit))) // cap at 100
    const skip = (pageNum - 1) * limitNum

    // ── Step 4: Run queries in parallel ──────────────────────────────────────
    // Promise.all runs both at the same time → faster than sequential awaits
    const [movies, total] = await Promise.all([
      Movie.find(filter)
        .sort(sortObj)
        .skip(skip)
        .limit(limitNum),
      Movie.countDocuments(filter), // total matching docs (for pagination UI)
    ])

    res.status(200).json({
      success: true,
      count: movies.length,         // movies returned in this page
      total,                        // total movies matching the filter
      totalPages: Math.ceil(total / limitNum),
      currentPage: pageNum,
      data: movies,
    })
  } catch (error) {
    next(error)
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Add a new movie to the logged-in user's list
// @route   POST /api/movies
// @access  Private
// @body    { title, genre, status?, rating?, overview?, releaseYear?, notes? }
//
// HOW CREATE WORKS:
//   Movie.create({ ...req.body, user: req.user._id })
//   → Mongoose validates the schema
//   → If valid, inserts a new document into the movies collection
//   → Returns the newly created document
// ─────────────────────────────────────────────────────────────────────────────
export const addMovie = async (req, res, next) => {
  try {
    // Destructure only the allowed fields from req.body
    // (never spread the full req.body blindly — users could inject any field)
    const { title, genre, status, rating, overview, releaseYear, poster, notes } = req.body

    const movie = await Movie.create({
      title,
      genre,
      status,
      rating,
      overview,
      releaseYear,
      poster,
      notes,
      user: req.user._id, // ← always set from the verified JWT, never from req.body
    })

    res.status(201).json({
      success: true,
      message: 'Movie added successfully',
      data: movie,
    })
  } catch (error) {
    next(error)
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Update a movie (status, rating, notes, etc.)
// @route   PUT /api/movies/:id
// @access  Private
// @params  id — the movie's MongoDB _id
// @body    Any subset of movie fields to update
//
// HOW UPDATE WORKS:
//   findOneAndUpdate({ _id, user }) = find a document matching BOTH conditions
//   { new: true }     = return the updated document (not the old one)
//   { runValidators } = re-run schema validators on the new values
//
// WHY findOneAndUpdate INSTEAD OF findByIdAndUpdate?
//   findOneAndUpdate lets us combine the ownership check ({ user: req.user._id })
//   INTO the query.  If the movie exists but belongs to a different user, the
//   query returns null — we can return a 404 without revealing it exists.
// ─────────────────────────────────────────────────────────────────────────────
export const updateMovie = async (req, res, next) => {
  try {
    const { title, genre, status, rating, overview, releaseYear, poster, notes } = req.body

    // Build update object — only include fields that were actually sent
    const updates = {}
    if (title      !== undefined) updates.title       = title
    if (genre      !== undefined) updates.genre       = genre
    if (status     !== undefined) updates.status      = status
    if (rating     !== undefined) updates.rating      = rating
    if (overview   !== undefined) updates.overview    = overview
    if (releaseYear !== undefined) updates.releaseYear = releaseYear
    if (poster     !== undefined) updates.poster      = poster
    if (notes      !== undefined) updates.notes       = notes

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No update fields provided.',
      })
    }

    // Find the movie by ID AND by user — ownership check built into the query
    const movie = await Movie.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id }, // filter
      updates,                                      // what to change
      {
        new: true,           // return the UPDATED document
        runValidators: true, // re-run schema validations on new values
      },
    )

    // If null: either the movie doesn't exist, or it belongs to another user
    // We return 404 either way — no info leakage about other users' movies
    if (!movie) {
      return res.status(404).json({
        success: false,
        message: 'Movie not found.',
      })
    }

    res.status(200).json({
      success: true,
      message: 'Movie updated successfully',
      data: movie,
    })
  } catch (error) {
    next(error)
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Delete a movie from the logged-in user's list
// @route   DELETE /api/movies/:id
// @access  Private
// @params  id — the movie's MongoDB _id
//
// HOW DELETE WORKS:
//   findOneAndDelete({ _id, user }) finds the document matching BOTH conditions
//   and atomically deletes it.  Returns the deleted document or null.
// ─────────────────────────────────────────────────────────────────────────────
export const deleteMovie = async (req, res, next) => {
  try {
    // The ownership check ({ user: req.user._id }) is inside the query
    const movie = await Movie.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    })

    if (!movie) {
      return res.status(404).json({
        success: false,
        message: 'Movie not found.',
      })
    }

    res.status(200).json({
      success: true,
      message: `"${movie.title}" removed from your list.`,
    })
  } catch (error) {
    next(error)
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get a single movie by ID
// @route   GET /api/movies/:id
// @access  Private
// ─────────────────────────────────────────────────────────────────────────────
export const getMovie = async (req, res, next) => {
  try {
    const movie = await Movie.findOne({
      _id: req.params.id,
      user: req.user._id,
    })

    if (!movie) {
      return res.status(404).json({
        success: false,
        message: 'Movie not found.',
      })
    }

    res.status(200).json({
      success: true,
      data: movie,
    })
  } catch (error) {
    next(error)
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get a summary/stats for the logged-in user's movies
// @route   GET /api/movies/stats
// @access  Private
//
// Uses MongoDB's aggregation pipeline to compute counts grouped by status.
// This is more efficient than fetching all documents and counting in JS.
// ─────────────────────────────────────────────────────────────────────────────
export const getMovieStats = async (req, res, next) => {
  try {
    // MongoDB Aggregation Pipeline — processes documents through stages
    const stats = await Movie.aggregate([
      // Stage 1: $match — filter to only this user's movies
      { $match: { user: req.user._id } },

      // Stage 2: $group — group by status and count each group
      {
        $group: {
          _id: '$status',     // group key
          count: { $sum: 1 }, // count documents in each group
          avgRating: { $avg: '$rating' }, // average rating per status group
        },
      },

      // Stage 3: $sort — sort groups alphabetically by status name
      { $sort: { _id: 1 } },
    ])

    // Also get total count and overall average rating
    const totals = await Movie.aggregate([
      { $match: { user: req.user._id } },
      {
        $group: {
          _id: null, // group ALL documents together
          total: { $sum: 1 },
          avgRating: { $avg: '$rating' },
        },
      },
    ])

    res.status(200).json({
      success: true,
      data: {
        byStatus: stats,
        total: totals[0]?.total || 0,
        avgRating: totals[0]?.avgRating
          ? Math.round(totals[0].avgRating * 10) / 10
          : null,
      },
    })
  } catch (error) {
    next(error)
  }
}
