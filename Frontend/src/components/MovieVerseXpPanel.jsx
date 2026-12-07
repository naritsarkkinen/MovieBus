import { LogOut, Star } from 'lucide-react'
import { apiRequest } from '../api/client'
import { XP_PER_LEVEL, levelForXp } from '../data/xp'
import useXpData from '../hooks/useXpData'
import { useEffect, useRef } from 'react'

async function loadTotal(token) {
  const { total_xp: total } = await apiRequest('/users/me/xp', { token })
  if (!Number.isSafeInteger(total) || total < 0) throw new Error('Invalid XP')
  return total
}

export default function MovieVerseXpPanel({
  session,
  avatar,
  revision,
  onProfile,
  profileOpen,
  onSignOut,
  pending,
  onLevelUp,
}) {
  const total = useXpData(session?.token, loadTotal, revision)
  const previous = useRef(null)

  useEffect(() => {
    if (!Number.isSafeInteger(total)) return
    const previousLevel =
      previous.current === null ? null : levelForXp(previous.current)
    previous.current = total
    if (previousLevel === null) return
    const currentLevel = levelForXp(total)
    if (currentLevel > previousLevel) onLevelUp?.(currentLevel)
  }, [total, onLevelUp])

  if (!session) {
    return (
      <button
        type="button"
        className="user-chip"
        onClick={onProfile}
        aria-label="Profile: Guest"
        aria-expanded={profileOpen}
        aria-controls="profile-panel"
      >
        <span aria-hidden="true">{avatar}</span>
        <span className="profile-name">Guest</span>
      </button>
    )
  }

  const ready = Number.isSafeInteger(total)
  return (
    <section className="map-xp" aria-label="Level progress">
      <div className="map-xp-profile">
        <button
          type="button"
          className="xp-identity"
          onClick={onProfile}
          aria-controls="profile-panel"
          aria-expanded={profileOpen}
          aria-label={'Profile: ' + session.profile.name}
          title="Your identity"
        >
          <span aria-hidden="true">{session.profile.avatar}</span>
          <strong>{session.profile.name}</strong>
        </button>
        <button
          type="button"
          className="xp-logout"
          disabled={pending}
          onClick={onSignOut}
          aria-label="Log out"
          title="Log out"
        >
          <LogOut size={15} aria-hidden="true" />
        </button>
      </div>
      <div className="map-xp-heading">
        <Star size={15} aria-hidden="true" />
        <strong>Level {ready ? levelForXp(total) : '—'}</strong>
        <span>{ready ? total.toLocaleString() + ' XP' : '— XP'}</span>
      </div>
      <progress
        aria-label="XP toward next level"
        max={XP_PER_LEVEL}
        value={ready ? total % XP_PER_LEVEL : 0}
      />
      <small>
        {ready
          ? `${XP_PER_LEVEL - (total % XP_PER_LEVEL)} XP to next level`
          : total === null
            ? 'XP unavailable'
            : 'Loading XP…'}
      </small>
    </section>
  )
}
