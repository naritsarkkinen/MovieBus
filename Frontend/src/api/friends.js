
import { apiRequest } from './client'

export const searchUsers = (name, token) =>
  apiRequest(`/friends/search?q=${encodeURIComponent(name)}`, { token })

export const fetchFriends = (token) =>
  apiRequest('/friends', { token })

export const fetchFriendRequests = (token) =>
  apiRequest('/friends/requests', { token })

export const sendFriendRequest = (id, token) =>
  apiRequest('/friends/requests', {
    method: 'POST',
    body: { receiver_id: id },
    token,
  })

export const respondFriendRequest = (id, status, token) =>
  apiRequest(`/friends/requests/${id}`, {
    method: 'PATCH',
    body: { status },
    token,
  })

export const deleteFriend = (id, token) =>
  apiRequest(`/friends/${id}`, { method: 'DELETE', token })
