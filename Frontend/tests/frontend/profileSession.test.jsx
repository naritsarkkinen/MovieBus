// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, it, vi } from 'vitest'
import useProfileEditor from '../../src/hooks/useProfileEditor'
import MovieVersePopups from '../../src/pages/MovieVersePopups'
import MovieVerseHud from '../../src/components/MovieVerseHud'
import MovieVerseXpPanel from '../../src/components/MovieVerseXpPanel'

let editor
let root
let container

function Profile() {
  editor = useProfileEditor(vi.fn())
  return <>
    <MovieVerseHud zones={[]} search="" searchResults={[]} name={editor.profile.name}
      signedIn={Boolean(editor.session)} />
    <MovieVerseXpPanel session={editor.session} onSignOut={editor.signOut} onProfile={editor.open} />
    <MovieVersePopups profile={editor} friends={{}} />
  </>
}

function reload() {
  if (root) act(() => root.unmount())
  container = document.createElement('div')
  root = createRoot(container)
  act(() => root.render(<Profile />))
}

afterEach(() => {
  act(() => root.unmount())
  root = null
  sessionStorage.clear()
  vi.unstubAllGlobals()
})

async function login() {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const exp = Math.floor(Date.now() / 1000) + 3600
  const token = 'header.' + btoa(JSON.stringify({ exp })) + '.signature'
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({
    token, user: { id: 1, display_name: 'Salah' },
  })))
  reload()
  act(() => editor.open())
  expect(container.querySelector('.account-form')).not.toBeNull()
  await act(async () => editor.signIn('login', { email: 'test@example.com', password: 'example' }))
  expect(container.querySelector('#profile-panel')).toBeNull()
  return { token, exp }
}

it('restores the signed-in account on reload and drops it after expiry', async () => {
  const { token, exp } = await login()
  reload()
  expect(editor.profile.name).toBe('Salah')
  expect(editor.session.token).toBe(token)
  const clock = vi.spyOn(Date, 'now').mockReturnValue(exp * 1000)
  try {
    reload()
    expect(editor.session).toBeNull()
    expect(sessionStorage.length).toBe(0)
  } finally {
    clock.mockRestore()
  }
})

it('signs out from the HUD with the panel closed and stays signed out after a reload', async () => {
  await login()
  reload()
  expect(container.querySelector('#profile-panel')).toBeNull()
  expect(container.querySelector('.mv-hud .user-chip')).toBeNull()
  act(() => container.querySelector('.xp-identity').click())
  expect(container.querySelector('#profile-panel')).not.toBeNull()
  act(() => editor.close())
  const signOut = container.querySelector('.map-xp button[aria-label="Log out"]')
  expect(signOut).not.toBeNull()
  act(() => signOut.click())
  expect(editor.session).toBeNull()
  reload()
  expect(editor.profile.name).toBe('Guest')
  expect(container.querySelector('.map-xp')).toBeNull()
  act(() => container.querySelector('button[aria-label="Profile: Guest"]').click())
  expect(container.querySelector('h2').textContent).toBe('Sign in')
  expect(container.querySelector('button[aria-label="Log out"]')).toBeNull()
})
