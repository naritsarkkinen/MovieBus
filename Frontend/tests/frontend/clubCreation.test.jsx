// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import MovieVersePage from '../../src/pages/MovieVersePage'

it('creates a club once and opens its page with the current session', async () => {
  const token = 'header.' + btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 })) + '.signature'
  const profile = { id: 1, name: 'Owner', avatar: '⭐', skin: 'violet' }
  const club = { club_id: 7, name: 'Movie Club', member_count: 1, max_members: 10, role: 'owner' }
  sessionStorage.setItem('moviebus.session', JSON.stringify({ token, profile }))

  let completeCreation
  const createRequest = new Promise((resolve) => { completeCreation = resolve })
  const fetchMock = vi.fn(async (url, options) => {
    if (url.endsWith('/clubs') && options.method === 'POST') return createRequest
    if (url.endsWith('/clubs/7')) {
      return Response.json({
        ...club,
        members: [{ id: 1, display_name: profile.name, role: 'owner' }],
        movies: [],
        reviews: [],
      })
    }
    if (url.endsWith('/friends/requests')) return Response.json({ incoming: [] })
    return Response.json([])
  })
  vi.stubGlobal('fetch', fetchMock)
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const container = document.createElement('div')
  const root = createRoot(container)

  try {
    await act(async () => root.render(<MovieVersePage />))
    expect(container.querySelector('.mv-bottom-profile').textContent).toContain('Owner')
    expect(container.querySelector('.walk-help, .walk-pad-controls')).toBeNull()

    act(() => container.querySelector('.create-club-button').click())
    const name = container.querySelector('#club-name')
    act(() => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(name, 'Movie Club')
      name.dispatchEvent(new Event('input', { bubbles: true }))
    })
    const form = name.closest('form')
    act(() => {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    })

    const requests = fetchMock.mock.calls.filter(([url, opts]) => url.endsWith('/clubs') && opts.method === 'POST')
    expect(requests).toHaveLength(1)
    expect(requests[0][1].headers.Authorization).toBe('Bearer ' + token)
    expect(JSON.parse(requests[0][1].body)).toEqual({ name: 'Movie Club', description: '', max_members: 10 })
    expect(form.querySelector('[type=submit]').disabled).toBe(true)

    await act(async () => completeCreation(Response.json(club, { status: 201 })))
    expect(container.querySelector('#club-name')).toBeNull()
    expect(container.querySelector('[role=dialog][aria-label="Movie Club"] .club-person small').textContent).toBe('Owner')
    expect(container.querySelector('.toast').textContent).toContain('Club created successfully!')
  } finally {
    act(() => root.unmount())
    sessionStorage.clear()
    vi.unstubAllGlobals()
  }
})
