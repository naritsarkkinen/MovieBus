import { useState } from 'react'
import { Search } from 'lucide-react'
import MoviePosterImage from './MoviePosterImage'

const MAX_RESULTS = 6

export default function MovieVerseSearch({
  search, onSearch, results, actorResults = [], searchLoading = false,
  hasMore = false, onPick, onPickActor, onLoadMore, onSeeAll,
}) {
  const [open, setOpen] = useState(false)
  const [highlight, setHighlight] = useState(-1)
  const shown = results.slice(0, MAX_RESULTS)
  const showList = open && search.trim() !== ''

  function close(input) {
    setOpen(false)
    setHighlight(-1)
    input.blur()
  }

  function handleKey(event) {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setHighlight(value => Math.min(value + 1, shown.length - 1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setHighlight(value => Math.max(value - 1, -1))
    } else if (event.key === 'Enter' && search.trim() !== '') {
      if (shown[highlight]) onPick(shown[highlight])
      else onSeeAll()
      close(event.target)
    } else if (event.key === 'Escape') {
      if (showList) event.stopPropagation()
      close(event.target)
    }
  }

  return <div className='search-wrap'>
    <div className='search-box'>
      <Search size={16} />
      <input value={search} onChange={(event) => { onSearch(event.target.value); setOpen(true); setHighlight(-1) }} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)} onKeyDown={handleKey} placeholder='Search movies or actors...' aria-label='Search movies or actors' />
    </div>
    {showList && <div className='search-results' onMouseDown={event => event.preventDefault()}>
      {actorResults.length > 0 && <><p className='search-heading'>Actors</p>{actorResults.map(actor => <button key={actor.id} className='search-actor' onClick={() => { onPickActor(actor); setOpen(false) }}><b>{actor.name}</b><small>{actor.known_for_department || 'Actor'}</small></button>)}</>}
      {shown.length === 0 && actorResults.length === 0 && !searchLoading && <p className='search-empty'>No results found for “{search}”</p>}
      {shown.map((movie, index) => <button key={movie.id} className={'search-result' + (index === highlight ? ' active' : '')} onMouseEnter={() => setHighlight(index)} onClick={() => { onPick(movie); setOpen(false) }}><span className={'search-thumb poster-' + movie.color}><MoviePosterImage src={movie.poster} title={movie.title} /><span>{movie.emoji}</span></span><span className='search-text'><b>{movie.title}</b><small>{movie.year} · {movie.genre}</small></span></button>)}
      {results.length > 0 && <button className='search-all' onClick={() => { onSeeAll(); setOpen(false) }}>See all {results.length} movie results <kbd>Enter</kbd></button>}
      {hasMore && <button className='search-all' disabled={searchLoading} onClick={onLoadMore}>{searchLoading ? 'Loading more...' : 'Load more movie results'}</button>}
      {searchLoading && results.length === 0 && <p className='search-empty'>Searching...</p>}
    </div>}
  </div>
}
