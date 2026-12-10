import { useEffect, useState } from 'react'
import { apiRequest } from '../api/client'

export default function useAdminAccess(token) {
  const [verifiedToken, setVerifiedToken] = useState(null)

  useEffect(() => {
    if (!token) return
    let active = true
    apiRequest('/auth/me', { token }).then(({ user }) => {
      if (active) setVerifiedToken(user.is_admin === true ? token : null)
    }).catch(() => {
      if (active) setVerifiedToken(null)
    })
    return () => { active = false }
  }, [token])

  return Boolean(token && verifiedToken === token)
}
