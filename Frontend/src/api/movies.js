import { API_URL, apiRequest } from './client'

const genreColors = {
  'Sci-Fi': 'violet',
  'Science Fiction': 'violet',
  Action: 'blue',
  Animation: 'pink',
  Horror: 'green',
  Comedy: 'rose',
  Romance: 'gold',
  Adventure: 'orange',
  Drama: 'steel',
}

// DB has only the path ("/abc.jpg"), TMDB images need no key
const TMDB_IMAGE_URL = 'https://image.tmdb.org/t/p/'

export function tmdbImage(path, size = 'w500') {
  return path ? TMDB_IMAGE_URL + size + path : null
}

// DB genre is a list: "Adventure, Action" → first one decides colour and tag
function firstGenre(genre) {
  return genre.split(',')[0].trim()
}

export function toMovie(row) {
  const genre = row.genre || 'Other'
  const main = firstGenre(genre)
  const count = Number(row.rating_count ?? 0)
  const rating = count > 0 && (row.average_rating ?? null) !== null
    ? Math.round(Number(row.average_rating) * 20) / 10
    : null

  return {
    id: row.id,
    title: row.title,
    year: row.release_year ?? '',
    genre,
    desc: row.description || 'No description yet.',
    emoji: row.poster_emoji || '🎬',
    poster: tmdbImage(row.poster_path, 'w500'),
    backdrop: tmdbImage(row.backdrop_path, 'w1280'),
    rating,
    votes: String(count),
    color: genreColors[main] || 'violet',
    tag: rating === null ? 'NEW' : rating >= 7.5 ? 'TOP RATED' : main.toUpperCase(),
  }
}

export function formatRating(rating) {
  return rating ?? 'New'
}

export async function loadMovies(options = {}) {
  const { search = '', actor = '', page = 1, baseUrl = API_URL } =
    typeof options === 'string' ? { baseUrl: options } : options
  try {
    const params = new URLSearchParams()
    if (search.trim()) params.set('search', search.trim())
    if (actor) params.set('actor', String(actor))
    if (page > 1) params.set('page', String(page))
    const query = params.toString()
    const rows = await apiRequest('/movies' + (query ? '?' + query : ''), { baseUrl })
    if (!Array.isArray(rows)) throw new Error('Invalid movie catalogue')
    return { movies: rows.map(toMovie), source: 'live' }
  } catch (error) {
    console.warn('Could not load movies:', error.message)
    return { movies: [], source: 'error', error: error.message }
  }
}

export async function searchActors(query, options) {
  const people = await apiRequest(`/movies/actors/search?search=${encodeURIComponent(query)}`, options)
  if (!Array.isArray(people)) throw new Error('Invalid actor search')
  return people
}

export async function fetchMovie(movieId, options) {
  const row = await apiRequest(`/movies/${movieId}`, options)
  return toMovie(row)
}
