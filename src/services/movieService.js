// src/services/movieService.js
// ─────────────────────────────────────────────────────────────────────────────
// All movie-related API calls in one place.
// Every function maps 1:1 to a backend route.
//
// BACKEND ROUTE TABLE (all require Authorization: Bearer <token>):
//   GET    /api/movies             getMovies(params)    ← search + filter + sort
//   POST   /api/movies             addMovie(data)
//   PUT    /api/movies/:id         updateMovie(id, data)
//   DELETE /api/movies/:id         deleteMovie(id)
//   GET    /api/movies/stats       getStats()
//
// api.js request interceptor automatically attaches the JWT to every call.
// ─────────────────────────────────────────────────────────────────────────────
import api from './api.js'

const movieService = {
  /**
   * Fetch movies with optional filtering/searching/sorting.
   * @param {Object} params - Query params forwarded to GET /api/movies
   *   {string}  search   - Partial title search (regex, case-insensitive)
   *   {string}  status   - Filter by status: watched|watching|plan_to_watch|dropped
   *   {string}  genre    - Filter by genre
   *   {string}  sortBy   - Sort field: createdAt|rating|title
   *   {string}  order    - Sort direction: asc|desc
   *   {number}  page     - Page number (default 1)
   *   {number}  limit    - Results per page (default 20)
   * @returns {Object} { data: Movie[], total, totalPages, currentPage }
   */
  getMovies: async (params = {}) => {
    // Strip empty string values so they don't become ?search=&status= in the URL
    const clean = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined)
    )
    const { data } = await api.get('/movies', { params: clean })
    return data
  },

  /**
   * Add a new movie to the logged-in user's list.
   * @param {Object} movieData - { title, genre, status, rating, releaseYear, notes }
   * @returns {Object} Created movie document
   */
  addMovie: async (movieData) => {
    const { data } = await api.post('/movies', movieData)
    return data.data
  },

  /**
   * Update one or more fields on an existing movie.
   * Only the fields you pass will be updated (partial update / PATCH semantics).
   * @param {string} id        - MongoDB _id of the movie
   * @param {Object} updates   - Fields to update
   * @returns {Object} Updated movie document
   */
  updateMovie: async (id, updates) => {
    const { data } = await api.put(`/movies/${id}`, updates)
    return data.data
  },

  /**
   * Delete a movie by ID.
   * @param {string} id - MongoDB _id of the movie
   * @returns {Object} Success message
   */
  deleteMovie: async (id) => {
    const { data } = await api.delete(`/movies/${id}`)
    return data
  },

  /**
   * Get aggregate stats for the logged-in user's movie collection.
   * Returns: { byStatus: [{ _id, count, avgRating }], total, avgRating }
   */
  getStats: async () => {
    const { data } = await api.get('/movies/stats')
    return data.data
  },
}

export default movieService
