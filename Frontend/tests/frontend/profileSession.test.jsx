// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, it, vi } from 'vitest'
import useProfileEditor from '../../src/hooks/useProfileEditor'
import MovieVersePopups from '../../src/pages/MovieVersePopups'
import MovieVerseHud from '../../src/components/MovieVerseHud'

let editor
let root
let container

function Profile() {
  editor = useProfileEditor(vi.fn())
  return <>
    <MovieVerseHud zones={[]} search="" searchResults={[]} name={editor.profile.name}
      onSignOut={editor.session ? editor.signOut : undefined} />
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
  await act(async () => editor.signIn('login', { email: 'test@example.com', password: 'example' }))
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

it('signs out beside the profile button with the panel closed and stays signed out after a reload', async () => {
  await login()
  reload()
  expect(container.querySelector('#profile-panel')).toBeNull()
  const signOut = container.querySelector('.user-chip + button[aria-label="Log out"]')
  expect(signOut).not.toBeNull()
  act(() => signOut.click())
  expect(editor.session).toBeNull()
  reload()
  expect(editor.profile.name).toBe('Guest')
  act(() => editor.open())
  expect(container.querySelector('h2').textContent).toBe('Sign in')
  expect(container.querySelector('button[aria-label="Log out"]')).toBeNull()
})
