import { useCallback, useEffect, useState } from 'react'
import { authenticate, saveAvatar } from '../api/users'

const GUEST = { name: 'Guest', skin: 'violet', avatar: '🧑🏽‍🚀' }

const SESSION_KEY = 'moviebus.session'

export function readSession() {
  try {
    const account = JSON.parse(window.sessionStorage.getItem(SESSION_KEY))
    if (!account?.profile?.id || typeof account.token !== 'string') return null
    const payload = account.token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const { exp } = JSON.parse(atob(payload))
    return exp * 1000 > Date.now() ? account : null
  } catch {
    return null
  }
}

// login session + Avatar Studio draft.
// draft = null → studio closed
export default function useProfileEditor(notify, onSignOut) {
  const [session, setSession] = useState(readSession)
  const [draft, setDraft] = useState(null)
  const [pending, setPending] = useState(false)
  const expire = useCallback(() => setSession(null), [])
  const profile = session?.profile ?? GUEST

  useEffect(() => {
    try {
      if (session) window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session))
      else window.sessionStorage.removeItem(SESSION_KEY)
    } catch {
      // The session still works in memory when browser storage is unavailable.
    }
  }, [session])

  function change(field, value) {
    setDraft((d) => ({ ...d, [field]: value }))
  }

  // pending = true while waiting for the API → buttons are disabled
  async function withPending(action) {
    if (pending) return
    setPending(true)
    try {
      await action()
    } finally {
      setPending(false)
    }
  }

  function signIn(mode, credentials) {
    return withPending(async () => {
      const account = await authenticate(mode, credentials)
      setSession(account)
      setDraft(mode === 'login' ? null : account.profile)
    })
  }

  function signOut() {
    setSession(null)
    setDraft(GUEST)
    onSignOut?.()
  }

  function save() {
    if (draft.name.trim().length < 2) {
      notify('Display name must be at least 2 characters')
      return
    }
    return withPending(async () => {
      try {
        const saved = await saveAvatar(session, draft)
        setSession((s) => ({ ...s, profile: saved }))
        setDraft(null)
        notify('Your explorer profile was saved')
      } catch (error) {
        if (error.status === 401) setSession(null) // token expired → log out
        notify('Save failed: ' + error.message)
      }
    })
  }

  return {
    session,
    profile,
    draft,
    pending,
    open: () => setDraft(profile),
    close: () => {
      if (!pending) setDraft(null)
    },
    change,
    signIn,
    signOut,
    save,
    expire,
  }
}
