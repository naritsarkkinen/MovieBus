import { useState } from 'react'
import useXpData from '../hooks/useXpData'
import { loadXpLeaderboard } from '../api/xpLeaderboard'
import { levelForXp } from '../data/xp'
import { MoveUpRight, Radio, UserMinus, UserPlus, X } from 'lucide-react'
import { ROOM_CAPACITY, roomGuests, roomOccupancy } from '../data/MovieVerseData'
import MovieVersePartyReviews from './MovieVersePartyReviews'

async function loadMemberScores(token) {
  const { rows } = await loadXpLeaderboard({ token })
  return new Map(rows.map(row => [row.id, row.xp]))
}

function RecipientInvitation({ friend, full, onRespond }) {
  const [expanded, setExpanded] = useState(false)
  return (
    <div className="recipient-invite">
      <button aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
        View invitation as {friend.name}
      </button>
      {expanded && (
        <div role="group" aria-label={'Demo invitation for ' + friend.name}>
          <p>Demo as {friend.name}: you’re invited to Friday Film Club.</p>
          {full && <p>The room is full.</p>}
          <button disabled={full} onClick={() => onRespond(friend, true)}>Accept</button>
          <button onClick={() => onRespond(friend, false)}>Decline</button>
        </div>
      )}
    </div>
  )
}

function friendStatus(friend, invited, accepted, declined) {
  if (accepted.has(friend.name)) return 'In Friday Film Club'
  if (declined.has(friend.name)) return 'Invitation declined'
  if (invited.has(friend.name)) return 'Invitation pending'
  return friend.status
}

export default function MovieVerseFriendsPanel({
  friends,
  onAddFriend,
  onRemoveFriend,
  friendRequests = [],
  onRespondRequest,
  invited,
  accepted,
  declined,
  joined,
  playerName,
  session,
  xpRevision,
  userReviews,
  children,
  onClose,
  onInvite,
  onRespondToInvite,
  onOpenFriend,
  onToggleRoom,
  searchResults = [],
  onSearchFriend,
}) {
  const [nameError, setNameError] = useState('')
  const [invitesOpen, setInvitesOpen] = useState(false)
  const occupancy = roomOccupancy(accepted.size, joined)
  const full = occupancy >= ROOM_CAPACITY
  const [successMessage, setSuccessMessage] = useState('')
  const token = session?.token
  const scores = useXpData(token, loadMemberScores, xpRevision, accepted)

  function progress(id) {
    if (!id || !token) return null
    if (scores === undefined) return <small>Loading XP…</small>
    const xp = scores?.get(Number(id))
    return <small>{xp === undefined ? 'XP unavailable' : `Level ${levelForXp(xp)} · ${xp} XP`}</small>
  }
  return (
    <aside id="friends-panel" className="friends-panel">
      <div className="friends-head">
        <div>
          <div className="eyebrow">YOUR ORBIT</div>
          <h3>
            Friends <span>{String(friends.length).padStart(2, '0')}</span>
          </h3>
        </div>
        <button className="icon-button" onClick={onClose} aria-label="Close">
          <X size={16} />
        </button>
      </div>
      <button className="invite-button" aria-expanded={invitesOpen}
        onClick={() => setInvitesOpen((open) => !open)}>
        <UserPlus size={16} aria-hidden="true" /> Invite friends
      </button>
      {invitesOpen && (
        <section className="party-invites" aria-label="Invite to Friday Film Club">
          <h4>Invite to Friday Film Club</h4>
          {friends.length === 0 && <p>Add a friend to send an invitation.</p>}
          {friends.map((friend) => (
            <div className="friend-row" key={friend.name}>
              <span>{friend.name}</span>
              <button
                disabled={invited.has(friend.name) || accepted.has(friend.name)}
                aria-label={'Invite ' + friend.name + ' to Friday Film Club'}
                onClick={() => onInvite(friend)}
              >
                {accepted.has(friend.name) ? 'In room' : invited.has(friend.name) ? 'Invitation sent' : 'Send invite'}
              </button>
              {invited.has(friend.name) && (
                <RecipientInvitation friend={friend} full={full} onRespond={onRespondToInvite} />
              )}
            </div>
          ))}
        </section>
      )}
      
      <div className="add-friend">
        <label htmlFor="friend-name">Find friends</label>
        <input
          id="friend-name"
          placeholder="Search users..."
          maxLength={40}
          onChange={(e) => onSearchFriend(e.target.value)}
        />

        {successMessage && (
          <div className="friend-success" role="status">
            ✓ {successMessage}
          </div>
        )}

        <div className="friend-search-results">
          {searchResults.map((user) => (
            <div className="friend-search-row" key={user.id}>
              <div className="friend-search-user">
                <div className="friend-avatar lavender">
                  {user.avatar_emoji || user.display_name[0].toUpperCase()}
                </div>
                <span>{user.display_name}</span>
              </div>
              <button
                type="button"
                onClick={async () => {
                  setNameError('')
                  setSuccessMessage('')

                  const error = await onAddFriend(user.id)
                  if (error) {
                    setNameError(error)
                    return
                  }

                  setSuccessMessage('Friend request sent successfully!')
                  setTimeout(() => setSuccessMessage(''), 3000)
                }}
              >
                Add friend
              </button>
            </div>
          ))}
        </div>

        {nameError && <small role="alert">{nameError}</small>}
      </div>


      {friendRequests.length > 0 && (
        <section className="party-invites">
          <h4>Friend requests</h4>
          {friendRequests.map((request) => (
            <div className="friend-row" key={request.id}>
              <span>{request.display_name}</span>
              <button onClick={() => onRespondRequest(request.id, 'accepted')}>
                Accept
              </button>
              <button onClick={() => onRespondRequest(request.id, 'rejected')}>
                Reject
              </button>
            </div>
          ))}
        </section>
      )}
      <div className="friend-list">
        {friends.length === 0 && <p>No friends yet.</p>}
        {friends.map((f) => (
          <div className="friend-row" key={f.name}>
            <button className="friend" onClick={() => onOpenFriend(f)}>
              <div className={'friend-avatar ' + f.color}>{f.initial}</div>
              <div>
                <b>{f.name}</b>
                <small>
                  {friendStatus(f, invited, accepted, declined)}
                </small>
              </div>
              <i />
            </button>
            <button
              className="remove-friend"
              aria-label={'Remove ' + f.name}
              title={'Remove ' + f.name}
              onClick={() => onRemoveFriend(f)}
            >
              <UserMinus size={14} aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
      <div className="room-card">
        <div className="room-art">✦</div>
        <div>
          <span className="eyebrow">FRIEND ROOM</span>
          <b>Friday Film Club</b>
          <small>
            {occupancy} / {ROOM_CAPACITY} explorers inside
          </small>
        </div>
        <div className="room-roster">
          <h4>Party members</h4>
          <ul aria-label="Party members">
            {roomGuests.map((guest) => <li key={guest}>{guest}</li>)}
            {Array.from(accepted, (name) => <li key={name}>{name} {progress(friends.find(f => f.name === name)?.id)}</li>)}
            {joined && <li>{playerName} (you) {progress(session?.profile.id)}</li>}
          </ul>
        </div>
        <button onClick={onToggleRoom} disabled={!joined && full}>
          {joined ? 'Leave' : 'Join'} <MoveUpRight size={12} />
        </button>
      </div>
      {joined && children}
      <MovieVersePartyReviews
        friends={friends}
        accepted={accepted}
        joined={joined}
        playerName={playerName}
        userReviews={userReviews}
      />
      <div className="activity">
        <div className="eyebrow">RECENT ACTIVITY</div>
        <p>
          <span className="activity-dot" /> <b>Mila</b> rated{' '}
          <b>Dune: Part Two</b>
        </p>
        <small>12 minutes ago</small>
        <p>
          <span className="activity-dot purple" /> <b>Alex</b> joined the
          universe
        </p>
        <small>34 minutes ago</small>
      </div>
      <div className="friends-note">
        <Radio size={14} /> Friends presence is simulated in this demo.
      </div>
    </aside>
  )
}
