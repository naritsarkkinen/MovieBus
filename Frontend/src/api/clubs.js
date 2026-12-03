
import { apiRequest } from './client'

export const createClub = (club, token) =>
  apiRequest('/clubs', {
    method: 'POST',
    body: club,
    token,
  })
