import { apiRequest } from './client'

export const fetchFavorites = (token, collection = 'favorites') =>
  apiRequest(`/${collection}`, { token })

export const addFavorite = (tmdbId, token, collection = 'favorites') =>
  apiRequest(`/${collection}`, {
    method: 'POST',
    token,
    body: { tmdb_id: tmdbId },
  })

export const removeFavorite = (tmdbId, token, collection = 'favorites') =>
  apiRequest(`/${collection}/${tmdbId}`, {
    method: 'DELETE',
    token,
  })
