// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import MovieVerseClubMovies from '../../src/components/MovieVerseClubMovies'
import MovieVerseClubs from '../../src/components/MovieVerseClubs'

it('browses shared movies with the Trending stack and opens the selected movie directly', () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const container = document.createElement('div')
  const root = createRoot(container)
  const club = {
    name: 'Sankarit',
    movies: [{ movie_id: 1 }, { movie_id: 2 }],
  }
  const movies = [
    { id: 1, title: 'First movie', genre: 'Drama', color: 'violet' },
    { id: 2, title: 'Second movie', genre: 'Drama', color: 'violet' },
  ]
  const close = vi.fn()
  const openMovie = vi.fn()
  const key = (name) => act(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: name })))

  try {
    act(() => root.render(<MovieVerseClubMovies
      club={club} movieFor={(id) => movies.find((movie) => movie.id === id)} onClose={close} onOpenMovie={openMovie}
    />))
    expect(container.querySelector('.stack-card.center').textContent).toContain('First movie')
    key('ArrowRight')
    expect(container.querySelector('.stack-card.center').textContent).toContain('Second movie')
    key('Enter')
    expect(openMovie).toHaveBeenCalledExactlyOnceWith(2)
    expect(container.querySelector('[aria-label="Club discussion"]')).toBeNull()
    key('Escape')
    expect(close).toHaveBeenCalledOnce()
  } finally {
    act(() => root.unmount())
    vi.unstubAllGlobals()
  }
})


it('joins the selected club on the first Enter and opens it on the next', async () => {
  const club = { club_id: 7, name: 'Sankarit', is_public: true, member_count: 1, max_members: 5 }
  const fetchMock = vi.fn(async (url, options) => {
    if (url.endsWith('/clubs/7/join') && options.method === 'POST') return new Response(null, { status: 204 })
    return Response.json(url.endsWith('/clubs') ? [club] : [])
  })
  vi.stubGlobal('fetch', fetchMock)
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const container = document.createElement('div')
  const root = createRoot(container)
  const open = vi.fn()
  const enter = () => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }))

  try {
    await act(async () => root.render(<MovieVerseClubs
      mode="browse" token="token" movies={[]} onClub={open} onError={vi.fn()}
    />))
    expect(container.querySelector('.stack-card.center').textContent).toContain('Join club')
    await act(async () => enter())
    expect(open).not.toHaveBeenCalled()
    expect(container.querySelector('.stack-card.center').textContent).toContain('2 / 5 members · Open club')
    act(() => enter())
    expect(open).toHaveBeenCalledExactlyOnceWith(7)
    expect(fetchMock.mock.calls.filter(([url]) => url.endsWith('/join'))).toHaveLength(1)
  } finally {
    act(() => root.unmount())
    vi.unstubAllGlobals()
  }
})

it('browses invitations and uses Backspace to decline and Enter to accept', async () => {
  const invitations = [{ id: 11, club_id: 7, name: 'Sankarit' }, { id: 12, club_id: 8, name: 'Film Club' }]
  const fetchMock = vi.fn(async (url, options) => {
    if (options.method === 'PATCH') {
      const invite = invitations.find(({ id }) => url.endsWith('/' + id))
      return Response.json({ club_id: invite.club_id })
    }
    return Response.json(url.endsWith('/invitations') ? invitations : [])
  })
  vi.stubGlobal('fetch', fetchMock)
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const container = document.createElement('div')
  const root = createRoot(container)
  const open = vi.fn()
  const key = (name) => window.dispatchEvent(new KeyboardEvent('keydown', { key: name }))

  try {
    await act(async () => root.render(<MovieVerseClubs
      mode="browse" token="token" movies={[]} onClub={open} onError={vi.fn()}
    />))
    act(() => container.querySelector('.club-stack-invitations').click())
    const dialog = container.querySelector('[aria-label="Club invitations"]')
    expect(dialog.querySelector('.stack-card.center').textContent).toContain('Sankarit')
    act(() => key('ArrowRight'))
    expect(dialog.querySelector('.stack-card.center').textContent).toContain('Film Club')
    await act(async () => key('Backspace'))
    expect(dialog.querySelector('.stack-card.center').textContent).toContain('Sankarit')
    expect(open).not.toHaveBeenCalled()
    await act(async () => key('Enter'))
    expect(open).toHaveBeenCalledExactlyOnceWith(7, 'Club invitation accepted')
    expect(fetchMock.mock.calls.filter(([, options]) => options.method === 'PATCH').map(([, options]) =>
      JSON.parse(options.body).status,
    )).toEqual(['declined', 'accepted'])
  } finally {
    act(() => root.unmount())
    vi.unstubAllGlobals()
  }
})
