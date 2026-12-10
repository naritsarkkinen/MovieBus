import { useCallback, useEffect, useRef, useState } from 'react'
import { Check, ChevronLeft, ChevronRight, Film, Mail, Send, Star, X } from 'lucide-react'
import {
  getClub, getClubFeed, getInvitations, joinClub,
  listClubs, myClubs, respondToInvitation, shareMovie,
} from '../api/clubs'
import { useClubData, useClubMovies } from '../hooks/useClubData'
import { fetchMovie } from '../api/movies'
import MoviePosterImage from './MoviePosterImage'
import ClubDetails from './MovieVerseClubDetails'
import MovieVerseCardStack from './MovieVerseCardStack'
import '../styles/create-club.css'

export default function MovieVerseClubs({ mode, clubId, movie, movies, token, friends, onClose, onClub, onMovie, onSignIn, onError, onClubExit }) {
  const title = { browse: 'Communities', feed: 'Community', share: 'Share to Club', club: 'Club' }[mode]
  const [busy, setBusy] = useState(false)
  const inFlight = useRef(false)
  const [message, setMessage] = useState('')

  const load = useCallback(async () => {
    if (!token) return null
    if (mode === 'share') return myClubs(token)
    if (mode === 'feed') return getClubFeed(token)
    if (mode === 'club') return getClub(clubId, token)
    const [clubs, invitations] = await Promise.all([listClubs(token), getInvitations(token)])
    return { clubs, invitations }
  }, [mode, clubId, token])
  const { data, setData, error, reload } = useClubData(load, onError)
  const movieFor = useClubMovies(mode === 'feed' ? data || [] : data?.movies || [], movies)

  async function act(action, success) {
    if (inFlight.current) return false
    inFlight.current = true
    setBusy(true)
    setMessage('')
    try {
      await action()
      if (success) setMessage(success)
      return true
    } catch (failure) {
      onError(failure)
      setMessage(failure.message)
      return false
    } finally {
      inFlight.current = false
      setBusy(false)
    }
  }

  function openMovie(id) {
    act(async () => onMovie(movieFor(id) || await fetchMovie(id)))
  }

  if (mode === 'browse' && data) {
    return <BrowseClubs data={data} busy={busy} token={token} act={act}
      onDeclined={(id) => setData((current) => ({
        ...current,
        invitations: current.invitations.filter((invite) => invite.id !== id),
      }))}
      message={message} onClose={onClose} onClub={onClub} onJoined={(id) => {
        setData((current) => ({
          ...current,
          clubs: current.clubs.map((club) => club.club_id === id
            ? { ...club, role: 'member', member_count: club.member_count + 1 }
            : club),
          invitations: current.invitations.filter((invite) => invite.club_id !== id),
        }))
      }} />
  }

  if (mode === 'share' && data?.length) {
    return <ShareToClub clubs={data} movie={movie} busy={busy} token={token}
      act={act} onClose={onClose} message={message} />
  }

  return (
    <div className="club-modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !busy) onClose()
    }}>
      <section className={mode === 'feed' ? 'club-modal club-page community-feed' : 'club-modal club-page'}
        role="dialog" aria-modal="true" aria-label={data?.name || title}>
        <header className="club-page-header">
          <h2>{data?.name || title}</h2>
          <button type="button" disabled={busy} onClick={onClose}>Close</button>
        </header>
        {!token && <button type="button" onClick={onSignIn}>Sign in to continue</button>}
        {token && !data && !error && <p role="status">Loading…</p>}
        {error && <p role="alert">{error} <button type="button" onClick={reload}>Retry</button></p>}
        {message && <p role="status">{message}</p>}
        {data && <ClubView
          mode={mode} data={data} busy={busy} token={token}
          act={act} reload={reload} onClub={onClub} onError={onError} message={message}
          clubId={clubId} movieFor={movieFor} openMovie={openMovie} onClubExit={onClubExit} friends={friends}
        />}
      </section>
    </div>
  )
}

function ClubView({ mode, ...props }) {
  if (mode === 'club') return <ClubDetails {...props} />
  if (mode === 'feed') return <ClubFeed {...props} />
  return <p>Join a club to share movies.</p>
}

function BrowseClubs({ data, busy, onClub, act, token, onDeclined, onJoined, onClose, message }) {
  const [invitationsOpen, setInvitationsOpen] = useState(false)

  async function respond(invitationId, status) {
    await act(async () => {
      const result = await respondToInvitation(invitationId, status, token)
      if (status === 'accepted') onClub(result.club_id, 'Club invitation accepted')
      else onDeclined(invitationId)
    })
  }

  function activate({ club }) {
    if (busy) return
    if (!canJoin(club)) {
      onClub(club.club_id)
      return
    }
    act(async () => {
      await joinClub(club.club_id, token)
      onJoined(club.club_id)
    }, 'Joined ' + club.name + '. Open the card to enter.')
  }

  return (
    <div className="club-modal-backdrop club-movie-browser">
      <div hidden={invitationsOpen}>
        <MovieVerseCardStack title="Communities" theme="discover" cards={data.clubs.map(clubCard)}
          active={!busy && !invitationsOpen} emptyText="No clubs yet." onOpen={activate} onClose={onClose}
          headerAction={data.invitations.length > 0 && (
            <button type="button" className="club-stack-invitations" disabled={busy}
              aria-haspopup="dialog" aria-expanded={invitationsOpen} onClick={() => setInvitationsOpen(true)}>
              <Mail size={15} aria-hidden="true" />
              Invitations <span className="club-invitation-count">{data.invitations.length}</span>
            </button>
          )} />
      </div>
      {invitationsOpen && (
        <InvitationStack invitations={data.invitations} busy={busy}
          onClose={() => setInvitationsOpen(false)} onRespond={respond} />
      )}
      {message && <p className="club-browser-status" role="status">{message}</p>}
    </div>
  )
}

function InvitationStack({ invitations, busy, onClose, onRespond }) {
  useEffect(() => {
    function escape(event) {
      if (event.key !== 'Escape') return
      event.stopImmediatePropagation()
      if (!busy) onClose()
    }
    window.addEventListener('keydown', escape, true)
    return () => window.removeEventListener('keydown', escape, true)
  }, [busy, onClose])

  const cards = invitations.map(({ id, name }) => ({ id, title: name, emoji: '✉', color: 'violet' }))
  const accept = ({ id }) => onRespond(id, 'accepted')
  const decline = ({ id }) => onRespond(id, 'declined')

  return (
    <div className="club-modal-backdrop club-invitation-stack" role="dialog" aria-modal="true" aria-label="Club invitations">
      <MovieVerseCardStack title="Club invitations" theme="discover" cards={cards}
        active={!busy} emptyText="No pending invitations." onOpen={accept} onClose={busy ? undefined : onClose}
        onDismissCard={decline} hint={cards.length ? '← → · scroll · swipe to browse' : ''}
        renderActions={(card) => (
          <div className="club-card-actions">
            <button type="button" className="club-card-action club-card-decline" disabled={busy} onClick={() => decline(card)}>
              <X size={15} aria-hidden="true" /> Decline <kbd>Backspace</kbd>
            </button>
            <button type="button" className="club-card-action" disabled={busy} onClick={() => accept(card)}>
              <Check size={15} aria-hidden="true" /> Accept <kbd>Enter</kbd>
            </button>
          </div>
        )} />
    </div>
  )
}

function canJoin(club) {
  return !club.role && club.is_public && club.member_count < club.max_members
}

function clubCard(club) {
  const status = club.role ? 'Open club' : canJoin(club) ? 'Join club' : 'Full · View club'
  return {
    id: club.club_id,
    title: club.name,
    sub: club.member_count + ' / ' + club.max_members + ' members · ' + status,
    description: club.description,
    emoji: club.role ? '✓' : '☰',
    color: club.role ? 'violet' : 'blue',
    club,
  }
}

const REVIEWS_PER_PAGE = 4

function ClubFeed({ data: reviews, movieFor, busy, openMovie }) {
  const [selectedPage, setSelectedPage] = useState(1)
  const pageCount = Math.ceil(reviews.length / REVIEWS_PER_PAGE)
  const page = Math.min(selectedPage, pageCount)
  const start = (page - 1) * REVIEWS_PER_PAGE
  const end = Math.min(start + REVIEWS_PER_PAGE, reviews.length)

  if (!reviews.length) return <p>No reviews from you, your friends, or your clubs yet.</p>
  return (
    <>
      <ul className="community-reviews" key={page} aria-label="Community reviews">
        {reviews.slice(start, end).map((review) => (
          <CommunityReview key={`${review.club_id ?? 'personal'}-${review.id}`}
            review={review} movie={movieFor(review.movie_id)} busy={busy} openMovie={openMovie} />
        ))}
      </ul>
      {pageCount > 1 && (
        <nav className="community-pagination" aria-label="Review pages">
          <button type="button" aria-label="Previous page" aria-disabled={page === 1}
            onClick={() => page > 1 && setSelectedPage(page - 1)}>
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <p role="status" aria-atomic="true">
            <strong>Page {page} of {pageCount}</strong>
            <span>Reviews {start + 1}–{end} of {reviews.length}</span>
          </p>
          <button type="button" aria-label="Next page" aria-disabled={page === pageCount}
            onClick={() => page < pageCount && setSelectedPage(page + 1)}>
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </nav>
      )}
    </>
  )
}

function CommunityReview({ review, movie, busy, openMovie }) {
  const { movie_id, display_name, club_name, body, score = null } = review
  const title = movie?.title || 'Movie #' + movie_id

  return (
    <li className="community-review-row">
      <div className="community-review-poster" aria-hidden="true">
        <Film size={16} />
        <MoviePosterImage src={movie?.poster} title={title} />
      </div>
      <div>
        <header>
          <strong>{display_name}</strong>
          {club_name && <span>{club_name}</span>}
        </header>
        <button type="button" className="community-review-movie" disabled={busy}
          onClick={() => openMovie(movie_id)}>{title}</button>
        <p>{body}</p>
        {score !== null && (
          <div className="community-review-rating" aria-label={`Rating ${score} out of 5`}>
            {[1, 2, 3, 4, 5].map((star) => (
              <Star key={star} size={13} fill={star <= score ? 'currentColor' : 'none'} aria-hidden="true" />
            ))}
            <span aria-hidden="true">{score}/5</span>
          </div>
        )}
      </div>
    </li>
  )
}

function ShareToClub({ clubs, movie, busy, act, token, onClose, message }) {
  const [sent, setSent] = useState([])
  const cards = clubs.map((club) => ({
    ...clubCard(club),
    sub: sent.includes(club.club_id) ? 'Shared' : club.member_count + ' / ' + club.max_members + ' members',
  }))

  function send({ id, title }) {
    if (busy || sent.includes(id)) return
    act(async () => {
      await shareMovie(id, movie.id, token)
      setSent((ids) => [...ids, id])
    }, 'Movie shared to ' + title)
  }

  return (
    <div className="club-modal-backdrop club-movie-browser club-share-stack" role="dialog" aria-modal="true" aria-label="Share to Club">
      <MovieVerseCardStack title="Share to Club" theme="discover" cards={cards}
        active={!busy} onOpen={send} onClose={busy ? undefined : onClose}
        hint={cards.length > 1 ? '← → · scroll · swipe to browse' : ''}
        renderActions={(card) => (
          <button type="button" className="club-card-action" disabled={busy || sent.includes(card.id)}
            aria-label={sent.includes(card.id) ? 'Shared' : 'Send to ' + card.title} onClick={() => send(card)}>
            <Send size={15} aria-hidden="true" />
            {sent.includes(card.id) ? 'Shared' : 'Send to club'}
          </button>
        )} />
      {message && <p className="club-browser-status" role="status">{message}</p>}
    </div>
  )
}


