import { createClub } from '../api/clubs'
import { useEffect, useMemo, useState } from 'react'
import {
  searchUsers, fetchFriends, fetchFriendRequests,
  sendFriendRequest, respondFriendRequest, deleteFriend,
} from '../api/friends'

function groupInvitations(invitations) {
  const groups = { pending: new Set(), accepted: new Set(), declined: new Set() }
  for (const [name, status] of invitations) groups[status].add(name)
  return groups
}

export default function useFriends(notify, initiallyOpen = false, session, onExpired, openClubId) {
  const [list, setList] = useState([])
  const [friendRequests, setFriendRequests] = useState([])
  const [outgoingIds, setOutgoingIds] = useState([])
  const [loadedToken, setLoadedToken] = useState(null)
  const [panelOpen, setPanelOpen] = useState(initiallyOpen)
  const [openFriend, setOpenFriend] = useState(null)
  const [searchResults, setSearchResults] = useState([])
  const [invitations, setInvitations] = useState(() => new Map())
  const { pending: invited, accepted, declined } = useMemo(
    () => groupInvitations(invitations), [invitations],
  )
  useEffect(() => {
  if (!session?.token) {
    setList([])
    setFriendRequests([])
    setOutgoingIds([])
    setLoadedToken(null)
    return
  }

  let active = true

  Promise.all([
    fetchFriends(session.token),
    fetchFriendRequests(session.token),
  ]).then(([users, requests]) => {
    if (!active) return
    setList(users.map(u => ({
      id: u.id,
      name: u.display_name,
      initial: u.display_name[0].toUpperCase(),
      color: 'lavender',
      status: 'Friend',
    })))
    setFriendRequests(requests.incoming)
    setOutgoingIds((requests.outgoing ?? []).map(request => request.receiver_id))
    setLoadedToken(session.token)
  }).catch(error => {
    if (active) {
      if (error.status === 401) onExpired()
      else notify(error.message)
    }
  })

  return () => { active = false }
}, [session?.token, panelOpen, openClubId])


async function respondRequest(id, status) {
  try {
    await respondFriendRequest(id, status, session.token)
    setFriendRequests(list => list.filter(r => r.id !== id))

    if (status === 'accepted') {
      const users = await fetchFriends(session.token)
      setList(users.map(u => ({
        id: u.id,
        name: u.display_name,
        initial: u.display_name[0].toUpperCase(),
        color: 'lavender',
        status: 'Friend',
      })))
    }
  } catch (error) {
    if (error.status === 401) onExpired()
    else notify(error.message)
  }
}

async function searchFriends(name) {
  if (!session?.token || name.trim().length < 2) {
    setSearchResults([])
    return
  }

  try {
    const users = await searchUsers(name.trim(), session.token)
    setSearchResults(users)
  } catch (error) {
    if (error.status === 401) onExpired()
    else notify(error.message)
  }
}

async function addFriend(id) {
  if (!session?.token) return 'Sign in first.'

  try {
    await sendFriendRequest(id, session.token)
    setOutgoingIds(ids => [...ids, id])
    setSearchResults([])
 
    return ''
  } catch (error) {
    if (error.status === 401) onExpired()
    return error.message
  }
}

async function removeFriend(friend) {
  try {
    await deleteFriend(friend.id, session.token)
    setList(list => list.filter(f => f.id !== friend.id))
    setOpenFriend(null)
    notify('Friend removed')
  } catch (error) {
    if (error.status === 401) onExpired()
    else notify(error.message)
  }
}

  function invite(friend) {
    if (invited.has(friend.name) || accepted.has(friend.name)) return
    setInvitations((current) => {
      const status = current.get(friend.name)
      if (status === 'pending' || status === 'accepted') return current
      return new Map(current).set(friend.name, 'pending')
    })
    notify('Friday Film Club invitation sent to ' + friend.name)
    setOpenFriend(null)
  }

  function respondToInvite(friend, accept) {
    setInvitations((current) => {
      if (current.get(friend.name) !== 'pending') return current
      return new Map(current).set(friend.name, accept ? 'accepted' : 'declined')
    })
  }

  function wave(friend) {
    notify('You waved at ' + friend.name + ' 👋')
    setOpenFriend(null)
  }

  return {
    list,
    canAddFriend: (id) => Boolean(session?.token) && loadedToken === session.token
      && id !== session.profile.id
      && !list.some(friend => friend.id === id)
      && !friendRequests.some(request => request.sender_id === id)
      && !outgoingIds.includes(id),
    outgoingIds,
    addFriend,
    removeFriend,
    friendRequests,
    respondRequest,
    panelOpen,
    openPanel: () => setPanelOpen(true),
    closePanel: () => setPanelOpen(false),
    togglePanel: () => setPanelOpen((v) => !v),
    openFriend,
    showFriend: setOpenFriend,
    closeFriend: () => setOpenFriend(null),
    invited,
    accepted,
    declined,
    isInvited: (friend) => Boolean(friend) && invited.has(friend.name),
    invite,
    respondToInvite,
    wave,
    searchResults,
    searchFriends,  
  }
}
