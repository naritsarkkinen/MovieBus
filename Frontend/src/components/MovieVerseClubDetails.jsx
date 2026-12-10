import { useCallback, useState } from 'react'
import { useEffect } from 'react'
import { ChevronRight, Film, LogOut, Pencil, Plus, Send, UserMinus } from 'lucide-react'
import {
  deleteClub, eligibleFriends, inviteFriends, joinClub, leaveClub,
  getClubMessages, removeClubMember, renameClub, sendClubMessage,
} from '../api/clubs'
import { useClubData } from '../hooks/useClubData'
import MovieVerseClubMovies from './MovieVerseClubMovies'
import MoviePosterImage from './MoviePosterImage'

export default function MovieVerseClubDetails({ data: club, busy, token, friends, act, reload, onError, movieFor, openMovie, onClubExit, message }) {
  const [browsing, setBrowsing] = useState(false)
  const owner = club.role === 'owner'
  const full = club.member_count >= club.max_members

  return (
    <>
      <div className="club-overview">
        {club.description && <p>{club.description}</p>}
        {!club.members && <p>{club.member_count} / {club.max_members} members{full && ' · Full'}</p>}
      </div>
      {!club.role && club.is_public && (
        <button type="button" disabled={busy || full} onClick={() => act(async () => {
          await joinClub(club.club_id, token)
          reload()
        }, 'Joined club')}>Join club</button>
      )}
      {club.members && (
        <>
          <ClubMembers club={club} busy={busy} token={token} friends={friends} act={act} reload={reload} onError={onError} />
          <SharedMovies movies={club.movies} movieFor={movieFor} onBrowse={() => setBrowsing(true)} />
          <ClubMessages clubId={club.club_id} token={token} onError={onError} />
          <footer className="club-footer">
            {owner ? (
              <ClubSettings club={club} token={token} busy={busy} act={act} reload={reload}
                onDeleted={() => onClubExit('Club deleted')} />
            ) : (
              <button type="button" className="club-leave" disabled={busy} onClick={() => {
                if (!window.confirm('Leave ' + club.name + '?')) return
                act(async () => {
                  await leaveClub(club.club_id, token)
                  onClubExit('You left ' + club.name)
                })
              }}><LogOut size={16} aria-hidden="true" /> Leave club</button>
            )}
          </footer>
          {browsing && <MovieVerseClubMovies club={club} movieFor={movieFor} onClose={() => setBrowsing(false)}
            onOpenMovie={openMovie} busy={busy} message={message} />}
        </>
      )}
    </>
  )
}

function SharedMovies({ movies, movieFor, onBrowse }) {
  return (
    <section className="club-section">
      <header><h3>Shared movies</h3><span className="club-section-count">{movies.length}</span></header>
      {movies.length ? (
        <button type="button" className="club-movie-preview" onClick={onBrowse}>
          <span className="club-preview-posters" aria-hidden="true">
            {movies.slice(0, 3).map(({ movie_id: id }) => {
              const movie = movieFor(id)
              return <span key={id} className={'club-preview-poster poster-' + (movie?.color || 'violet')}>
                <Film size={18} />
                <MoviePosterImage src={movie?.poster} title={movie?.title} />
              </span>
            })}
          </span>
          <strong>Browse movies</strong>
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      ) : <p>No movies shared yet.</p>}
    </section>
  )
}

function ClubMessages({ clubId, token, onError }) {
  const [messages, setMessages] = useState([])
  const [body, setBody] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)

  const loadMessages = useCallback(async (showError = true) => {
    try {
      const latest = await getClubMessages(clubId, token)
      setMessages(latest)
    } catch (error) {
      if (showError) onError(error)
    } finally {
      setLoading(false)
    }
  }, [clubId, token, onError])

  useEffect(() => {
    loadMessages()
    const timer = setInterval(() => loadMessages(false), 4000)
    return () => clearInterval(timer)
  }, [loadMessages])

  async function send(event) {
    event.preventDefault()
    const text = body.trim()
    if (!text || sending) return
    setSending(true)
    try {
      const message = await sendClubMessage(clubId, text, token)
      setMessages((current) => [...current, message])
      setBody('')
    } catch (error) {
      onError(error)
    } finally {
      setSending(false)
    }
  }

  return (
    <section className="club-section">
      <header><h3>Club messages</h3><span className="club-section-count">{messages.length}</span></header>
      <div className="club-message-preview">
        {loading && <p>Loading messages…</p>}
        {!loading && !messages.length && <p>No messages yet. Start the conversation.</p>}
        <ul className="club-message-list" aria-label="Club messages">
          {messages.map((message) => (
            <li key={message.id}>
              <span className="club-message-avatar">{message.avatar_emoji || message.display_name.slice(0, 1)}</span>
              <div>
                <strong>{message.display_name}</strong>
                <time dateTime={message.created_at}>{new Date(message.created_at).toLocaleString()}</time>
                <p>{message.body}</p>
              </div>
            </li>
          ))}
        </ul>
        <form className="club-message-composer" onSubmit={send}>
          <input aria-label="Message" placeholder="Write a message" value={body}
            onChange={(event) => setBody(event.target.value)} maxLength={1000} />
          <button type="submit" aria-label="Send message" disabled={sending || !body.trim()}>
            <Send size={16} aria-hidden="true" />
          </button>
        </form>
      </div>
    </section>
  )
}

function ClubSettings({ club, token, busy, act, reload, onDeleted }) {
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(club.name)
  if (!editing) {
    return <button type="button" onClick={() => {
      setName(club.name)
      setEditing(true)
    }}><Pencil size={14} aria-hidden="true" /> Edit club</button>
  }
  return (
    <form className="club-settings" onSubmit={(event) => {
      event.preventDefault()
      act(async () => {
        await renameClub(club.club_id, name.trim(), token)
        reload()
        setEditing(false)
      }, 'Club renamed')
    }}>
      <label htmlFor="rename-club">Club name</label>
      <input id="rename-club" value={name} onChange={(event) => setName(event.target.value)} maxLength={100} required />
      <div className="club-action-row">
        <button type="submit" disabled={busy || name.trim().length < 3 || name.trim() === club.name}>Save name</button>
        <button type="button" disabled={busy} onClick={() => setEditing(false)}>Cancel</button>
        <button className="club-danger" type="button" disabled={busy} onClick={() => {
          if (!window.confirm('Permanently delete ' + club.name + ' and its shared movies, reviews and invitations?')) return
          act(async () => {
            await deleteClub(club.club_id, token)
            onDeleted()
          })
        }}>Delete club</button>
      </div>
    </form>
  )
}

function ClubMembers({ club, busy, token, friends, act, reload, onError }) {
  const owner = club.role === 'owner'

  function addFriend(member) {
    act(async () => {
      const error = await friends.addFriend(member.id)
      if (error) throw new Error(error)
    }, 'Friend request sent to ' + member.display_name)
  }

  function remove(member) {
    if (!window.confirm('Remove ' + member.display_name + ' from ' + club.name + '?')) return
    act(async () => {
      await removeClubMember(club.club_id, member.id, token)
      reload()
    }, 'Member removed')
  }

  return (
    <section className="club-section">
      <header>
        <h3>Members</h3>
        <span className="club-section-count">{club.member_count} / {club.max_members}</span>
      </header>
      {owner && <ClubInvite clubId={club.club_id} token={token} busy={busy} act={act} onError={onError} />}
      <ul className="club-members">
        {club.members.map((member) => (
          <li key={member.id} className="club-person">
            <Person user={member} />
            <div className="club-member-actions">
              {member.role === 'owner' && <small>Owner</small>}
              {owner && member.role !== 'owner' && (
                <button type="button" disabled={busy} aria-label={'Remove ' + member.display_name}
                  onClick={() => remove(member)}><UserMinus size={16} aria-hidden="true" /></button>
              )}
              {friends?.canAddFriend(member.id) && (
                <button type="button" className="club-add-friend" disabled={busy}
                  aria-label={'Add friend: ' + member.display_name}
                  onClick={() => addFriend(member)}>Add friend</button>
              )}
              {friends?.outgoingIds.includes(member.id) && <small>Request sent</small>}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

function ClubInvite({ clubId, token, busy, act, onError }) {
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState([])
  const load = useCallback(() => open ? eligibleFriends(clubId, token) : Promise.resolve(null), [open, clubId, token])
  const { data: friends, error, reload } = useClubData(load, onError)

  return (
    <div className="club-invite">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Plus size={16} aria-hidden="true" /> Invite friends
      </button>
      {open && (
        <fieldset disabled={busy}>
          <legend>Select friends</legend>
          {error && <p role="alert">{error} <button type="button" onClick={reload}>Retry</button></p>}
          {!error && !friends && <p>Loading…</p>}
          {friends?.length === 0 && <p>No eligible friends to invite.</p>}
          {friends?.map((friend) => (
            <label key={friend.id} className="club-person">
              <Person user={friend} />
              <input type="checkbox" checked={selected.includes(friend.id)} onChange={(event) => {
                setSelected(event.target.checked ? [...selected, friend.id] : selected.filter((id) => id !== friend.id))
              }} />
            </label>
          ))}
          <button type="button" disabled={!selected.length} onClick={() => act(async () => {
            await inviteFriends(clubId, selected, token)
            setSelected([])
            reload()
          }, 'Invitations sent')}>Send invitations{selected.length > 0 && ' (' + selected.length + ')'}</button>
        </fieldset>
      )}
    </div>
  )
}

function Person({ user }) {
  return <>
    <span className="club-avatar" aria-hidden="true">{user.avatar_emoji || user.display_name.slice(0, 1)}</span>
    <strong>{user.display_name}</strong>
  </>
}
