
import { apiRequest } from './client'

export const createClub = (club, token) =>
  apiRequest('/clubs', {
    method: 'POST',
    body: club,
    token,
  })

const request = (path, token, method = 'GET', body) =>
  apiRequest('/clubs' + path, { token, method, body })

export const listClubs = (token) => request('', token)
export const myClubs = (token) => request('/mine', token)
export const getClub = (id, token) => request('/' + id, token)
export const joinClub = (id, token) => request('/' + id + '/join', token, 'POST')
export const leaveClub = (id, token) => request('/' + id + '/membership', token, 'DELETE')
export const getInvitations = (token) => request('/invitations', token)
export const respondToInvitation = (id, status, token) =>
  request('/invitations/' + id, token, 'PATCH', { status })
export const eligibleFriends = (id, token) => request('/' + id + '/invitations/eligible', token)
export const inviteFriends = (id, user_ids, token) => request('/' + id + '/invitations', token, 'POST', { user_ids })
export const shareMovie = (id, movieId, token) => request('/' + id + '/movies/' + movieId, token, 'POST')
export const getClubFeed = (token) => request('/feed', token)
export const renameClub = (id, name, token) => request('/' + id, token, 'PATCH', { name })
export const deleteClub = (id, token) => request('/' + id, token, 'DELETE')
export const removeClubMember = (id, userId, token) => request('/' + id + '/members/' + userId, token, 'DELETE')
export const getClubMessages = (id, token) => request('/' + id + '/messages', token)
export const sendClubMessage = (id, body, token) =>
  request('/' + id + '/messages', token, 'POST', { body })
