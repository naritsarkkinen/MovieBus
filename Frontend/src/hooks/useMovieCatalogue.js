import { useEffect, useState } from 'react'
import { fetchMovie, loadMovies, searchActors } from '../api/movies'
import { fetchCommunities } from '../api/communities'

function replaceMovie(list, latest) {
  return list.map((movie) => (movie.id === latest.id ? latest : movie))
}

// loads movies + communities from the API once,
// and fresh details for the movie that is open
export default function useMovieCatalogue({ selectedId, search, notify }) {
  const [movies, setMovies] = useState([])
  const [searchResults, setSearchResults] = useState([])
  const [actorResults, setActorResults] = useState([])
  const [actorId, setActorId] = useState(null)
  const [searchPage, setSearchPage] = useState(1)
  const [searchLoading, setSearchLoading] = useState(false)
  const [hasMoreSearch, setHasMoreSearch] = useState(false)
  const [dataSource, setDataSource] = useState('loading') // loading | live | error
  const [loadError, setLoadError] = useState('')
  const [communities, setCommunities] = useState([])
  const live = dataSource === 'live'

  useEffect(() => {
    let ignore = false // page closed → ignore late answer
    loadMovies().then((result) => {
      if (ignore) return
      setMovies(result.movies)
      setDataSource(result.source)
      setLoadError(result.error || '')
      if (result.error) notify('Could not load movies: ' + result.error)
    })
    fetchCommunities()
      .then((list) => {
        if (!ignore) setCommunities(list)
      })
      .catch((error) => {
        if (!ignore) console.warn('Could not load communities:', error.message)
      })
    return () => {
      ignore = true
    }
  }, [notify])

  useEffect(() => {
    const query = search.trim()
    if (!query) {
      setSearchResults([])
      setActorResults([])
      setSearchPage(1)
      setHasMoreSearch(false)
      return undefined
    }

    let ignore = false
    setSearchLoading(true)
    const timer = setTimeout(() => {
      const movieRequest = loadMovies(actorId ? { actor: actorId } : { search: query })
      const actorRequest = actorId ? Promise.resolve([]) : searchActors(query)
      Promise.all([movieRequest, actorRequest]).then(([result, actors]) => {
        if (ignore) return
        setSearchResults(result.movies)
        setActorResults(actors)
        setSearchPage(1)
        setHasMoreSearch(result.movies.length === 20)
        if (result.error) notify('Could not search movies: ' + result.error)
      }).catch((error) => {
        if (!ignore) notify('Could not search actors: ' + error.message)
      }).finally(() => {
        if (!ignore) setSearchLoading(false)
      })
    }, 300)

    return () => {
      ignore = true
      clearTimeout(timer)
      setSearchLoading(false)
    }
  }, [search, actorId, notify])

  function selectActor(actor) {
    setActorId(actor.id)
    setActorResults([])
  }

  function clearActor() {
    setActorId(null)
  }

  async function loadMoreSearch() {
    if (searchLoading || !hasMoreSearch || !search.trim()) return
    const nextPage = searchPage + 1
    setSearchLoading(true)
    const result = await loadMovies(actorId
      ? { actor: actorId, page: nextPage }
      : { search: search.trim(), page: nextPage })
    setSearchLoading(false)
    setSearchPage(nextPage)
    setSearchResults(current => [...current, ...result.movies])
    setHasMoreSearch(result.movies.length === 20)
    if (result.error) notify('Could not load more movies: ' + result.error)
  }

  useEffect(() => {
    if (!live || selectedId === null) return
    fetchMovie(selectedId)
      .then((latest) => {
        setMovies((list) => replaceMovie(list, latest))
        setSearchResults((list) => replaceMovie(list, latest))
      })
      .catch((error) => notify('Could not load movie details: ' + error.message))
  }, [live, selectedId, notify])

  // after rating: get new average, swap the movie in the list
  function refreshMovie(id) {
    return fetchMovie(id)
      .then((latest) => {
        setMovies((list) => replaceMovie(list, latest))
        setSearchResults((list) => replaceMovie(list, latest))
      })
      .catch((error) =>
        notify('Could not refresh movie details: ' + error.message),
      )
  }

  return {
    movies, searchResults, actorResults, searchLoading, hasMoreSearch,
    selectActor, clearActor, loadMoreSearch,
    communities, dataSource, loadError, live, refreshMovie,
  }
}
