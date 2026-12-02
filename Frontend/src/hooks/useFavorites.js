
import { useEffect, useState } from 'react'
import { fetchFavorites, addFavorite, removeFavorite } from '../api/favorites'

export default function useFavorites(session, notify, onExpired) {
  const [movies, setMovies] = useState([])

  useEffect(() => {
    if (!session) {
      setMovies([])
      return
    }

    let active = true

    fetchFavorites(session.token)
      .then((list) => {
        if (active) setMovies(list)
      })
      .catch((error) => {
        if (!active) return
        if (error.status === 401) onExpired()
        else notify('Could not load favorites: ' + error.message)
      })

    return () => { active = false }
  }, [session?.token])

  async function toggle(movieId) {
    if (!session) return notify('Sign in to save favorites')

    const saved = movies.some((m) => m.tmdb_id === movieId)

    try {
      if (saved) {
        await removeFavorite(movieId, session.token)
        setMovies((list) => list.filter((m) => m.tmdb_id !== movieId))
      } else {
        await addFavorite(movieId, session.token)
        const list = await fetchFavorites(session.token)
        setMovies(list)
      }

      notify(saved ? 'Removed from favorites' : 'Added to favorites')
    } catch (error) {
      if (error.status === 401) onExpired()
      else notify('Favorites failed: ' + error.message)
    }
  }

  return {
    movies,
    isFavorite: (id) => movies.some((m) => m.tmdb_id === id),
    toggle,
  }
}
