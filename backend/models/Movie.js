// backend/models/Movie.js
// ─────────────────────────────────────────────────────────────────────────────
// Mongoose schema for a Movie document.
//
// WHY userId (user field) IS STORED ON EVERY MOVIE?
// ─────────────────────────────────────────────────────────────────────────────
// MongoDB has no concept of "tables per user". All movies live in ONE collection.
// To know which movies belong to which user, we store a reference (ObjectId)
// to the User document on each Movie.
//
// This is called a "reference relationship" (like a foreign key in SQL):
//
//   User Collection          Movie Collection
//   ┌─────────────────┐      ┌──────────────────────────────┐
//   │ _id: "usr_001"  │◄─────│ user: "usr_001"  (reference) │
//   │ name: "Alice"   │      │ title: "Inception"           │
//   └─────────────────┘      ├──────────────────────────────┤
//                            │ user: "usr_001"              │
//                            │ title: "Interstellar"        │
//                            ├──────────────────────────────┤
//                            │ user: "usr_002"  ← Bob's     │
//                            │ title: "The Matrix"          │
//                            └──────────────────────────────┘
//
// When Alice queries GET /api/movies, we filter:
//   Movie.find({ user: req.user._id })  →  only Alice's movies
//
// This is the standard pattern for user-owned resources in MongoDB.
// ─────────────────────────────────────────────────────────────────────────────
import mongoose from 'mongoose'

const movieSchema = new mongoose.Schema(
  {
    // ── Core fields (required by the task) ────────────────────────────────────
    title: {
      type: String,
      required: [true, 'Movie title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },

    genre: {
      type: String,
      required: [true, 'Genre is required'],
      trim: true,
      enum: {
        values: [
          // Standard genres
          'Action', 'Adventure', 'Animation', 'Comedy', 'Crime',
          'Documentary', 'Drama', 'Fantasy', 'Horror', 'Mystery',
          'Romance', 'Sci-Fi', 'Thriller', 'Western', 'Other',
          // TMDB full names (so TMDB data never gets rejected)
          'Science Fiction', 'Family', 'History', 'War', 'Music', 'TV Movie',
        ],
        message: '{VALUE} is not a supported genre',
      },
    },

    // User's personal rating: 1–10, optional (null until user rates it)
    rating: {
      type: Number,
      min: [1, 'Rating must be at least 1'],
      max: [10, 'Rating cannot exceed 10'],
      default: null,
    },

    // Watch status — controls which list the movie appears in
    status: {
      type: String,
      required: [true, 'Status is required'],
      enum: {
        values: ['plan_to_watch', 'watching', 'watched', 'dropped'],
        message: '{VALUE} is not a valid status',
      },
      default: 'plan_to_watch',
    },

    // ── Relationship field ────────────────────────────────────────────────────
    // ObjectId reference to the User who added this movie.
    // mongoose.Schema.Types.ObjectId is the type for a reference.
    // ref: 'User' enables Mongoose's .populate() to auto-fetch the user doc.
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Movie must belong to a user'],
    },

    // ── Optional enrichment fields ────────────────────────────────────────────
    // These are nice-to-have — poster image, short summary, release year
    poster: {
      type: String,
      default: '',
    },
    overview: {
      type: String,
      trim: true,
      maxlength: [1000, 'Overview cannot exceed 1000 characters'],
      default: '',
    },
    releaseYear: {
      type: Number,
      min: [1888, 'Release year must be after 1888'], // first movie ever made
      max: [new Date().getFullYear() + 5, 'Release year is too far in the future'],
      default: null,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
      default: '',
    },
  },
  {
    // Automatically adds `createdAt` and `updatedAt` fields
    timestamps: true,
  },
)

// ── Indexes ──────────────────────────────────────────────────────────────────
// Compound index on (user + title) — speeds up the search query where we filter
// by user AND search by title at the same time.
movieSchema.index({ user: 1, title: 1 })

// Index on status — speeds up filtering by status for a specific user
movieSchema.index({ user: 1, status: 1 })

const Movie = mongoose.model('Movie', movieSchema)

export default Movie
