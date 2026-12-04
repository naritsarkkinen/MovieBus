import { useEffect } from 'react'
import { movieCard } from '../data/MovieVerseCards'
import MovieVerseCardStack from './MovieVerseCardStack'

export default function MovieVerseClubMovies({ club, movieFor, onClose, onOpenMovie, busy, message }) {
  const cards = club.movies.map(({ movie_id: id }) => {
    const movie = movieFor(id)
    return movie ? movieCard(movie) : { id, title: 'Movie #' + id, emoji: '🎬', color: 'violet' }
  })

  useEffect(() => {
    function escape(event) {
      if (event.key !== 'Escape') return
      event.stopImmediatePropagation()
      if (!busy) onClose()
    }
    window.addEventListener('keydown', escape, true)
    return () => window.removeEventListener('keydown', escape, true)
  }, [busy, onClose])

  return (
    <div className="club-movie-browser">
      <MovieVerseCardStack
        title={club.name + ' · Shared movies'}
        theme="discover"
        cards={cards}
        emptyText="No movies shared yet."
        active={!busy}
        onOpen={({ id }) => onOpenMovie(id)}
        onClose={onClose}
      />
      {message && <p className="club-browser-status" role="status">{message}</p>}
    </div>
  )
}
