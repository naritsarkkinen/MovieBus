
// @vitest-environment happy-dom
import { useState, act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import MovieVerseFriendsPanel from '../../src/components/MovieVerseFriendsPanel'
import useCommunityMembership from '../../src/hooks/useCommunityMembership'

const initialFriends = [
  { id: 1, name: 'Mila', initial: 'M', color: 'lavender', status: 'Friend' },
  { id: 2, name: 'Alex', initial: 'A', color: 'lavender', status: 'Friend' },
]

function FriendsDemo() {
  const [friends, setFriends] = useState(initialFriends)
  const [invitations, setInvitations] = useState({})
  const [requests, setRequests] = useState([{ id: 8, display_name: 'Casey' }])
  const [results, setResults] = useState([
    { id: 3, display_name: 'Robin', avatar_emoji: '🎬' },
  ])

  const names = status => new Set(
    Object.keys(invitations).filter(name => invitations[name] === status)
  )

  const invited = names('pending')
  const accepted = names('accepted')
  const declined = names('declined')
  const membership = useCommunityMembership(() => {}, accepted.size)

  function invite(friend) {
    setInvitations(current => ({ ...current, [friend.name]: 'pending' }))
  }

  function respondToInvite(friend, accept) {
    setInvitations(current => ({
      ...current,
      [friend.name]: accept ? 'accepted' : 'declined',
    }))
  }

  function removeFriend(friend) {
    setFriends(current => current.filter(f => f.id !== friend.id))
    setInvitations(current => {
      const updated = { ...current }
      delete updated[friend.name]
      return updated
    })
  }

  function respondRequest(id, status) {
    setRequests(current => current.filter(r => r.id !== id))
    if (status === 'accepted') {
      setFriends(current => [
        ...current,
        { id: 4, name: 'Casey', initial: 'C', color: 'lavender', status: 'Friend' },
      ])
    }
  }

  async function addFriend() {
    setResults([])
    return ''
  }

  return (
    <MovieVerseFriendsPanel
      friends={friends}
      invited={invited}
      accepted={accepted}
      declined={declined}
      joined={membership.joined}
      playerName="Robin"
      onToggleRoom={membership.toggleRoom}
      onInvite={invite}
      onRespondToInvite={respondToInvite}
      onAddFriend={addFriend}
      onRemoveFriend={removeFriend}
      friendRequests={requests}
      onRespondRequest={respondRequest}
      searchResults={results}
      onSearchFriend={() => {}}
      onOpenFriend={() => {}}
      onClose={() => {}}
    />
  )
}

let container
let root

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  act(() => root.render(<FriendsDemo />))
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
  vi.unstubAllGlobals()
})

function click(selector) {
  const button = container.querySelector(selector)
  expect(button).not.toBeNull()
  act(() => button.click())
}

it('shows actual XP for joined accounts, including zero, without ranking demo guests', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => Response.json([
    { user_id: 7, display_name: 'Robin', total_xp: 0 },
    { user_id: 8, display_name: 'Mila', total_xp: 24 },
    { user_id: 9, display_name: 'Other', total_xp: 60 },
  ])))
  await act(async () => root.render(<MovieVerseFriendsPanel
    session={{ token: 'test', profile: { id: 7 } }} playerName="Robin" joined
    friends={[{ id: 8, name: 'Mila' }]} invited={new Set()} accepted={new Set(['Mila'])}
    declined={new Set()} />))
  expect(members()).toContain('Mila Level 3 · 24 XP')
  expect(members()).toContain('Robin (you) Level 1 · 0 XP')
  expect(members()).toContain('Guest 1')
  expect(members().join(' ')).not.toContain('Other')
})

function members() {
  return [...container.querySelectorAll('ul[aria-label="Party members"] li')]
    .map(row => row.textContent.trim())
}

function inviteMila() {
  click('.invite-button')
  click('[aria-label="Invite Mila to Friday Film Club"]')
}

function respondToMila(response) {
  inviteMila()
  const view = [...container.querySelectorAll('button')]
    .find(button => button.textContent === 'View invitation as Mila')
  expect(view).toBeDefined()
  act(() => view.click())

  const button = [...container.querySelectorAll('button')]
    .find(item => item.textContent.trim() === response)
  expect(button).toBeDefined()
  act(() => button.click())
}

it('sends a party invitation without adding the guest to the room', () => {
  inviteMila()
  const send = container.querySelector('[aria-label="Invite Mila to Friday Film Club"]')

  expect(send.disabled).toBe(true)
  expect(send.textContent).toBe('Invitation sent')
  expect(container.querySelector('.friend-list').textContent).toContain('Invitation pending')
  expect(members()).not.toContain('Mila')
  expect(members()).toHaveLength(2)
})

it('adds an invited friend to the room after acceptance', () => {
  respondToMila('Accept')

  expect(members()).toContain('Mila')
  expect(members()).toHaveLength(3)
  expect(container.querySelector('.room-card small').textContent)
    .toContain('3 / 6')

  click('[aria-label="Remove Mila"]')
  expect(members()).not.toContain('Mila')
  expect(members()).toHaveLength(2)
})

it('allows another invitation after rejection', () => {
  respondToMila('Decline')

  expect(members()).not.toContain('Mila')

  const send = container.querySelector('[aria-label="Invite Mila to Friday Film Club"]')
  expect(send.disabled).toBe(false)

  act(() => send.click())
  expect(send.disabled).toBe(true)
})

it('shows the current player only while inside the room', () => {
  const initial = members()

  click('.room-card button')
  expect(members()).toContain('Robin (you)')

  click('.room-card button')
  expect(members()).toEqual(initial)
})

it('shows user search results and successful friend request feedback', async () => {
  expect(container.textContent).toContain('Robin')

  const add = [...container.querySelectorAll('.friend-search-row button')]
    .find(button => button.textContent.includes('Add friend'))

  expect(add).toBeDefined()

  await act(async () => {
    add.click()
    await Promise.resolve()
  })

  expect(container.textContent).toContain('Friend request sent successfully!')
  expect(container.querySelectorAll('.friend-search-row')).toHaveLength(0)
})

it('accepts a friend request and updates the friend list', () => {
  const request = [...container.querySelectorAll('.party-invites')]
    .find(section => section.textContent.includes('Friend requests'))

  const accept = [...request.querySelectorAll('button')]
    .find(button => button.textContent.trim() === 'Accept')

  act(() => accept.click())

  expect(container.querySelector('.friend-list').textContent).toContain('Casey')
  expect(container.textContent).not.toContain('Friend requests')
})

it('rejects a friend request without creating a friendship', () => {
  const request = [...container.querySelectorAll('.party-invites')]
    .find(section => section.textContent.includes('Friend requests'))

  const reject = [...request.querySelectorAll('button')]
    .find(button => button.textContent.trim() === 'Reject')

  act(() => reject.click())

  expect(container.querySelector('.friend-list').textContent).not.toContain('Casey')
  expect(container.textContent).not.toContain('Friend requests')
})

it('removes a friend from the list', () => {
  click('[aria-label="Remove Mila"]')

  expect(container.querySelector('.friend-list').textContent).not.toContain('Mila')
  expect(container.querySelector('h3').textContent).toContain('01')
})
