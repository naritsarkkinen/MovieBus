import { apiRequest } from './client'

export const fetchFavorites = (token) =>
  apiRequest('/favorites', { token })

export const addFavorite = (tmdbId, token) =>
  apiRequest('/favorites', {
    method: 'POST',
    token,
    body: { tmdb_id: tmdbId },
  })

export const removeFavorite = (tmdbId, token) =>
  apiRequest(`/favorites/${tmdbId}`, {
    method: 'DELETE',
    token,
  })