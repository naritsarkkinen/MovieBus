import { useEffect, useState } from 'react'
import { fetchMovie } from '../api/movies'

export function useClubData(load, onError) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    let current = true
    load().then((result) => {
      if (!current) return
      setData(result)
      setError('')
    }).catch((failure) => {
      if (!current) return
      setError(failure.message)
      onError(failure)
    })
    return () => { current = false }
  }, [load, onError, revision])

  return { data, setData, error, reload: () => setRevision((value) => value + 1) }
}

export function useClubMovies(items, movies) {
  const [loaded, setLoaded] = useState({})
  const ids = [...new Set(items.map((item) => item.movie_id))]
    .filter((id) => !movies.some((movie) => movie.id === id)).join(',')

  useEffect(() => {
    if (!ids) return
    let current = true
    async function load() {
      const remaining = ids.split(',')
      while (current && remaining.length) {
        const batch = await Promise.allSettled(remaining.splice(0, 4).map((id) => fetchMovie(id)))
        if (!current) return
        setLoaded((previous) => ({
          ...previous,
          ...Object.fromEntries(batch.flatMap((result) =>
            result.status === 'fulfilled' ? [[result.value.id, result.value]] : [],
          )),
        }))
      }
    }
    load()
    return () => { current = false }
  }, [ids])

  return (id) => movies.find((movie) => movie.id === id) || loaded[id]
}
