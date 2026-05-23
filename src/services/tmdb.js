// src/services/tmdb.js
// ─────────────────────────────────────────────────────────────────────────────
// TMDB API wrapper. All calls go through this file.
// Free API — get your key at https://www.themoviedb.org/settings/api
//
// We use the v3 API key (shorter) via query param ?api_key=...
// Image CDN: https://image.tmdb.org/t/p/{size}/{path}
//   Sizes: w92, w154, w185, w342, w500, w780, original
// ─────────────────────────────────────────────────────────────────────────────

const KEY   = import.meta.env.VITE_TMDB_KEY || ''
const BASE  = 'https://api.themoviedb.org/3'

// Is the key a short v3 key or a long Bearer token?
const isBearer = KEY.length > 50

async function tmdbFetch(path, params = {}) {
  if (!KEY) throw new Error('VITE_TMDB_KEY not set in .env')

  const url = new URL(`${BASE}${path}`)
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v))
  if (!isBearer) url.searchParams.set('api_key', KEY)

  const headers = isBearer
    ? { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' }
    : { 'Content-Type': 'application/json' }

  const res = await fetch(url.toString(), { headers })
  if (!res.ok) throw new Error(`TMDB ${res.status}: ${res.statusText}`)
  return res.json()
}

// ── Image helpers ──────────────────────────────────────────────────────────
export const posterUrl   = (path, size = 'w342')    => path ? `https://image.tmdb.org/t/p/${size}${path}` : null
export const backdropUrl = (path, size = 'original') => path ? `https://image.tmdb.org/t/p/${size}${path}` : null
export const avatarUrl   = (path, size = 'w185')    => path ? `https://image.tmdb.org/t/p/${size}${path}` : null

// ── Movie endpoints ────────────────────────────────────────────────────────

/** Search movies by title */
export async function searchMovies(query, page = 1) {
  if (!query.trim()) return { results: [], total_results: 0, total_pages: 0 }
  const data = await tmdbFetch('/search/movie', { query: query.trim(), page, include_adult: false, language: 'en-US' })
  return data
}

/** Trending movies (week) */
export async function getTrending(timeWindow = 'week') {
  return tmdbFetch(`/trending/movie/${timeWindow}`, { language: 'en-US' })
}

/** Popular movies */
export async function getPopular(page = 1) {
  return tmdbFetch('/movie/popular', { language: 'en-US', page })
}

/** Top rated movies */
export async function getTopRated(page = 1) {
  return tmdbFetch('/movie/top_rated', { language: 'en-US', page })
}

/** Now playing in theatres */
export async function getNowPlaying() {
  return tmdbFetch('/movie/now_playing', { language: 'en-US' })
}

/** Full movie details */
export async function getMovieDetails(tmdbId) {
  return tmdbFetch(`/movie/${tmdbId}`, {
    language: 'en-US',
    append_to_response: 'credits,videos,similar',
  })
}

/** Discover by genre */
export async function discoverByGenre(genreId, page = 1) {
  return tmdbFetch('/discover/movie', {
    with_genres: genreId, sort_by: 'popularity.desc',
    language: 'en-US', page,
  })
}

/** Genre list — movies */
export async function getGenreList() {
  return tmdbFetch('/genre/movie/list', { language: 'en-US' })
}

// ── TV Series endpoints ────────────────────────────────────────────────────
export async function getTrendingTV()  { return tmdbFetch('/trending/tv/week',  { language: 'en-US' }) }
export async function getPopularTV()   { return tmdbFetch('/tv/popular',         { language: 'en-US' }) }
export async function getTopRatedTV()  { return tmdbFetch('/tv/top_rated',       { language: 'en-US' }) }
export async function getOnAirTV()     { return tmdbFetch('/tv/on_the_air',      { language: 'en-US' }) }
export async function getTVDetails(id) {
  return tmdbFetch(`/tv/${id}`, { language: 'en-US', append_to_response: 'credits,videos,similar' })
}
export async function getTVGenreList() { return tmdbFetch('/genre/tv/list', { language: 'en-US' }) }

/** Discover movies by genre id */
export async function discoverMoviesByGenre(genreId, page = 1) {
  return tmdbFetch('/discover/movie', {
    with_genres: genreId, sort_by: 'popularity.desc',
    language: 'en-US', page, 'vote_count.gte': 200,
  })
}

// ── Genre name normalizer (TMDB → our schema) ─────────────────────────────
// TMDB uses full names like "Science Fiction"; our backend uses short names like "Sci-Fi"
const GENRE_MAP = {
  'Science Fiction': 'Sci-Fi',
  'Family':          'Adventure',
  'War':             'Drama',
  'History':         'Documentary',
  'TV Movie':        'Other',
  'Music':           'Other',
}

function normalizeGenre(name) {
  return GENRE_MAP[name] || name || 'Other'
}

// ── Shape a TMDB result into our app's movie schema ───────────────────────
export function tmdbToMovie(t) {
  return {
    title:        t.title || t.original_title,
    genre:        'Other',           // resolved from genre_ids by caller
    rating:       null,
    status:       'plan_to_watch',
    releaseYear:  t.release_date ? parseInt(t.release_date.slice(0, 4)) : null,
    poster:       posterUrl(t.poster_path),
    backdrop:     backdropUrl(t.backdrop_path),
    overview:     t.overview,
    tmdbId:       t.id,
    tmdbRating:   t.vote_average ? Math.round(t.vote_average * 10) / 10 : null,
    tmdbVotes:    t.vote_count,
    originalLang: t.original_language,
    popularity:   t.popularity,
  }
}

export { normalizeGenre }

// TMDB genre id → name map (the most common ones)
export const TMDB_GENRES = {
  28:'Action', 12:'Adventure', 16:'Animation', 35:'Comedy', 80:'Crime',
  99:'Documentary', 18:'Drama', 10751:'Family', 14:'Fantasy', 36:'History',
  27:'Horror', 10402:'Music', 9648:'Mystery', 10749:'Romance', 878:'Sci-Fi',
  10770:'TV Movie', 53:'Thriller', 10752:'War', 37:'Western',
}

export function primaryGenre(genre_ids = []) {
  for (const id of genre_ids) {
    if (TMDB_GENRES[id]) return TMDB_GENRES[id]
  }
  return 'Other'
}
