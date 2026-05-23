// src/hooks/useMovies.js
// ─────────────────────────────────────────────────────────────────────────────
// Custom hook — owns ALL movie state and business logic.
// Components just call: const { movies, addMovie, deleteMovie, ... } = useMovies()
//
// WHY a custom hook instead of putting all this in the component?
//   • Separation of concerns: the component handles UI, the hook handles data
//   • Reusable across multiple pages (Dashboard, Watchlist, Watched, etc.)
//   • Easier to test — just test the hook, not the whole component tree
//
// STATE MANAGED:
//   movies      — the current page's movie list (changes as filters change)
//   stats       — aggregated counts (total, by status, avg rating)
//   loading     — true while fetching
//   statsLoading— true while fetching stats
//   error       — API error message or null
//   filters     — current search/status/genre/sort values
//   pagination  — total, totalPages, currentPage
// ─────────────────────────────────────────────────────────────────────────────
import { useState, useEffect, useCallback, useRef } from 'react'
import movieService from '../services/movieService.js'

const DEFAULT_FILTERS = {
  search:  '',
  status:  '',
  genre:   '',
  sortBy:  'createdAt',
  order:   'desc',
}

export function useMovies() {
  const [movies, setMovies]             = useState([])
  const [stats, setStats]               = useState(null)
  const [loading, setLoading]           = useState(true)
  const [statsLoading, setStatsLoading] = useState(true)
  const [error, setError]               = useState(null)
  const [filters, setFilters]           = useState(DEFAULT_FILTERS)
  const [pagination, setPagination]     = useState({ total: 0, totalPages: 1, currentPage: 1 })

  // Debounce timer ref — so we don't fire a request on every keystroke
  const debounceTimer = useRef(null)

  // ── Fetch movies ────────────────────────────────────────────────────────────
  const fetchMovies = useCallback(async (params) => {
    setLoading(true)
    setError(null)
    try {
      const result = await movieService.getMovies(params)
      setMovies(result.data)
      setPagination({
        total:       result.total,
        totalPages:  result.totalPages,
        currentPage: result.currentPage,
      })
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load movies.')
    } finally {
      setLoading(false)
    }
  }, [])

  // ── Fetch stats ─────────────────────────────────────────────────────────────
  const fetchStats = useCallback(async () => {
    setStatsLoading(true)
    try {
      const result = await movieService.getStats()
      setStats(result)
    } catch {
      // Stats are non-critical — don't show an error, just leave them null
    } finally {
      setStatsLoading(false)
    }
  }, [])

  // ── Initial load ────────────────────────────────────────────────────────────
  useEffect(() => {
    fetchMovies(DEFAULT_FILTERS)
    fetchStats()
  }, [fetchMovies, fetchStats])

  // ── Re-fetch when filters change (with debounce on search) ─────────────────
  useEffect(() => {
    // Clear any pending timer
    if (debounceTimer.current) clearTimeout(debounceTimer.current)

    // For search changes: wait 400ms before firing; for other filters: fire immediately
    const delay = filters.search !== undefined ? 400 : 0

    debounceTimer.current = setTimeout(() => {
      fetchMovies(filters)
    }, delay)

    return () => clearTimeout(debounceTimer.current)
  }, [filters, fetchMovies])

  // ── Update a single filter field ────────────────────────────────────────────
  const setFilter = useCallback((key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }, [])

  // ── Reset all filters ────────────────────────────────────────────────────────
  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS)
  }, [])

  // ── Add a movie ─────────────────────────────────────────────────────────────
  const addMovie = useCallback(async (formData) => {
    const newMovie = await movieService.addMovie(formData)
    // Optimistically prepend — then re-fetch stats
    setMovies(prev => [newMovie, ...prev])
    fetchStats()
    return newMovie
  }, [fetchStats])

  // ── Update a movie ──────────────────────────────────────────────────────────
  const updateMovie = useCallback(async (id, updates) => {
    const updated = await movieService.updateMovie(id, updates)
    // Update in-place — no need to re-fetch the whole list
    setMovies(prev => prev.map(m => m._id === id ? updated : m))
    fetchStats()
    return updated
  }, [fetchStats])

  // ── Delete a movie ──────────────────────────────────────────────────────────
  const deleteMovie = useCallback(async (id) => {
    await movieService.deleteMovie(id)
    // Remove from local state immediately — optimistic update
    setMovies(prev => prev.filter(m => m._id !== id))
    fetchStats()
  }, [fetchStats])

  // ── Quick status change (mark as watched, etc.) ─────────────────────────────
  const markStatus = useCallback(async (id, status) => {
    return updateMovie(id, { status })
  }, [updateMovie])

  return {
    // Data
    movies,
    stats,
    pagination,

    // Loading & error states
    loading,
    statsLoading,
    error,

    // Filters
    filters,
    setFilter,
    resetFilters,

    // CRUD
    addMovie,
    updateMovie,
    deleteMovie,
    markStatus,

    // Manual refetch (pull-to-refresh / retry)
    refetch: () => { fetchMovies(filters); fetchStats() },
  }
}
