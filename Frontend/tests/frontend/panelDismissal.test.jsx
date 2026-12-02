// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import MovieVersePage from '../../src/pages/MovieVersePage'

it('keeps panel actions usable and dismisses either panel when clicking the world', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.stubGlobal('fetch', vi.fn(async () => Response.json([])))
  const container = document.createElement('div')
  const root = createRoot(container)
  const click = (selector) => act(() => container.querySelector(selector).click())
  try {
    await act(async () => root.render(<MovieVersePage />))
    click('[aria-controls="profile-panel"]')
    click('#profile-panel input[name="email"]')
    expect(container.querySelector('#profile-panel')).toBeTruthy()
    click('.walk-world')
    expect(container.querySelector('#profile-panel')).toBeNull()

    click('[aria-controls="friends-panel"]')
    click('#friends-panel .invite-button')
    expect(container.querySelector('#friends-panel .party-invites')).toBeTruthy()
    click('.walk-world')
    expect(container.querySelector('#friends-panel')).toBeNull()

    click('[aria-controls="friends-panel"]')
    click('[aria-controls="profile-panel"]')
    expect(container.querySelector('#friends-panel')).toBeNull()
    click('[aria-controls="friends-panel"]')
    expect(container.querySelector('#profile-panel')).toBeNull()
    expect(container.querySelector('#friends-panel')).toBeTruthy()
  } finally {
    act(() => root.unmount())
    vi.unstubAllGlobals()
  }
})
