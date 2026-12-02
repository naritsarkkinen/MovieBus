
import { communityCard, movieCard } from './MovieVerseCards'

const EMPTY_WATCHLIST =
  'Nothing saved yet. Open a movie and press “Save to watchlist”.'

export const API_FAILED_TEXT =
  'Could not load movies from the API. Check that the backend is running.'

export const STACK_TITLES = {
  trending: 'Trending dimension',
  discover: 'Discover dimension',
  community: 'Community dimension',
  watchlist: 'Your watchlist',
  favorites: 'Your favorites',
  communities: 'Communities',
}

export function placeCards({
  zone, stackMovies, watchlistMovies, favoriteMovies = [], communities, isMember,
}) {
  if (zone === 'watchlist') return watchlistMovies.map(movieCard)
  if (zone === 'favorites') return favoriteMovies.map(movieCard)
  if (zone === 'communities') {
    return communities.map((c) => communityCard(c, isMember(c)))
  }
  return stackMovies.map(movieCard)
}

export function placeEmptyText(zone, apiFailed) {
  if (zone === 'watchlist') return EMPTY_WATCHLIST
  if (zone === 'favorites') return 'No favorites yet. Add movies using the heart button.'
  if (zone === 'communities') return 'No communities yet.'
  if (apiFailed) return API_FAILED_TEXT
  return 'No movies here. Try another search or genre.'
}
