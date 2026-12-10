
import { useEffect, useRef, useState } from 'react'
import { fetchFavorites, addFavorite, removeFavorite } from '../api/favorites'

export default function useFavorites(session, notify, onExpired, collection = 'favorites') {
  const [movies, setMovies] = useState([])
  const activeRequest = useRef(null)

  useEffect(() => {
    setMovies([])
    if (!session) {
      return
    }

    let active = true
    const request = { loading: true }
    activeRequest.current = request

    fetchFavorites(session.token, collection)
      .then((list) => {
        if (active) setMovies(list)
      })
      .catch((error) => {
        if (!active) return
        if (error.status === 401) onExpired()
        else notify('Could not load ' + collection + ': ' + error.message)
      })
      .finally(() => { request.loading = false })

    return () => {
      active = false
      activeRequest.current = null
    }
  }, [session?.token, collection])

  async function toggle(movieId) {
    if (!session) return notify('Sign in to save to ' + collection)
    const request = activeRequest.current
    if (!request || request.loading) return
    request.loading = true

    const saved = movies.some((m) => m.tmdb_id === movieId)

    try {
      if (saved) {
        await removeFavorite(movieId, session.token, collection)
        if (activeRequest.current === request) {
          setMovies((list) => list.filter((m) => m.tmdb_id !== movieId))
        }
      } else {
        await addFavorite(movieId, session.token, collection)
        const list = await fetchFavorites(session.token, collection)
        if (activeRequest.current === request) setMovies(list)
      }

      if (activeRequest.current === request) {
        notify((saved ? 'Removed from ' : 'Added to ') + collection)
      }
    } catch (error) {
      if (activeRequest.current !== request) return
      if (error.status === 401) onExpired()
      else notify('Could not update ' + collection + ': ' + error.message)
    } finally {
      request.loading = false
    }
  }

  return {
    movies,
    isSaved: (id) => movies.some((m) => m.tmdb_id === id),
    toggle,
  }
}
