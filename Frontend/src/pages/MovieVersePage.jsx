import { useCallback, useMemo, useRef, useState } from 'react'
import './MovieVersePage.css'
import { zones } from '../data/MovieVerseData'
import { splitMovies } from '../data/MovieVerseWorldLayout'
import useMovieVerseApi from '../hooks/useMovieVerseApi'
import useSharedMovieThread from '../hooks/useSharedMovieThread'
import useToast from '../hooks/useToast'
import useEscapeKey from '../hooks/useEscapeKey'
import useMovieCatalogue from '../hooks/useMovieCatalogue'
import useMovieFilters from '../hooks/useMovieFilters'
import useMovieFeedback from '../hooks/useMovieFeedback'
import MovieVerseCreateClub from '../components/MovieVerseCreateClub'
import MovieVerseClubs from '../components/MovieVerseClubs'
import { createClub } from '../api/clubs'
import useFavorites from '../hooks/useFavorites'
import useCommunityMembership from '../hooks/useCommunityMembership'
import useProfileEditor from '../hooks/useProfileEditor'
import useFriends from '../hooks/useFriends'
import useWorldNavigation from '../hooks/useWorldNavigation'
import MovieVerseWorld from '../components/MovieVerseWorld'
import MovieVerseXpPanel from '../components/MovieVerseXpPanel'
import MovieVerseHud from '../components/MovieVerseHud'
import MovieVerseXpLeaderboard from '../components/MovieVerseXpLeaderboard'
import MovieVerseFriendsPanel from '../components/MovieVerseFriendsPanel'
import MovieVerseSharedReview from '../components/MovieVerseSharedReview'
import MovieVersePlaceStack from '../components/MovieVersePlaceStack'
import MovieVerseToast from '../components/MovieVerseToast'
import MovieVersePopups from './MovieVersePopups'
import AdminDashboard from './AdminDashboard'

// world underneath, everything else = overlays on top.
// State lives in hooks (src/hooks); the page only connects them.
export default function MovieVersePage() {
  const [toast, notify] = useToast()
  const [worldVersion, setWorldVersion] = useState(0)
  const profile = useProfileEditor(notify, () =>
    setWorldVersion((version) => version + 1),
  )
  // Start a fresh world on sign-out so the next account cannot see local drafts or lists.
  return (
    <MovieVerseSession
      key={worldVersion}
      profile={profile}
      toast={toast}
      notify={notify}
    />
  )
}

function MovieVerseSession({ profile, toast, notify }) {
  const [profileSlot, setProfileSlot] = useState(null)
  const [selectedId, setSelectedId] = useState(null)
  const [catalogueOpen, setCatalogueOpen] = useState(false)
  const [leaderboardOpen, setLeaderboardOpen] = useState(false)
  const [createClubOpen, setCreateClubOpen] = useState(false)
  const [creatingClub, setCreatingClub] = useState(false)
  const creationInFlight = useRef(false)
  const [openClubId, setOpenClubId] = useState(null)
  const [sharingMovie, setSharingMovie] = useState(false)
  const [portalMovie, setPortalMovie] = useState(null)
  const [clubMovieId, setClubMovieId] = useState(
    () => new URLSearchParams(window.location.search).get('clubMovie') || '',
  )
  const [adminOpen, setAdminOpen] = useState(false)

  const friends = useFriends(
    notify,
    Boolean(clubMovieId),
    profile.session,
    profile.expire,
    openClubId,
  )
  const [search, setSearch] = useState('')
  const catalogue = useMovieCatalogue({ selectedId, search, notify })
  const filters = useMovieFilters(
    search ? catalogue.searchResults : catalogue.movies,
  )

  function handleSearch(value) {
    catalogue.clearActor()
    setSearch(value)
  }

  function pickActor(actor) {
    catalogue.selectActor(actor)
    setSearch(actor.name)
  }
  const watchlist = useFavorites(profile.session, notify, profile.expire, 'watchlist')
  const favorites = useFavorites(profile.session, notify, profile.expire)
  const membership = useCommunityMembership(notify, friends.accepted.size)
  const api = useMovieVerseApi({
    session: profile.session,
    onExpired: profile.expire,
    selectedId: catalogue.live ? selectedId : null,
    notify,
  })
  const feedback = useMovieFeedback({
    api,
    refreshMovie: catalogue.refreshMovie,
  })
  const world = useWorldNavigation({
    onStudio: profile.open,
    onRoom: friends.openPanel,
    onZoneSwitch: () => {
      setSearch('')
      filters.setActiveGenre('All')
    },
  })

  const { movies } = catalogue
  const allMovies = useMemo(
    () => [
      ...movies,
      ...catalogue.searchResults.filter(
        (movie) => !movies.some((item) => item.id === movie.id),
      ),
    ],
    [movies, catalogue.searchResults],
  )
  const clubMovie = movies.find((movie) => String(movie.id) === clubMovieId)
  const thread = useSharedMovieThread(
    friends.panelOpen && membership.joined && clubMovie ? clubMovie.id : null,
    api.reviewRevision,
  )

  const groups = useMemo(() => splitMovies(movies), [movies])
  const stackMovies = (groups[world.zone] || []).filter((m) =>
    filters.visibleIds.has(m.id),
  )
  const watchlistMovies = watchlist.movies.map(savedMovie)
  const favoriteMovies = favorites.movies.map(savedMovie)
  const selected =
    allMovies.find((m) => m.id === selectedId) ||
    favoriteMovies.find((m) => m.id === selectedId) ||
    watchlistMovies.find((m) => m.id === selectedId) ||
    (portalMovie?.id === selectedId ? portalMovie : null)
  function savedMovie(m) {
    return {
      id: m.tmdb_id,
      title: m.title || 'Movie unavailable',
      year: m.release_year || '',
      genre: m.genres?.join(', ') || '',
      rating: m.tmdb_rating ?? 0,
      poster: m.poster_url,
      color: 'blue',
      emoji: '🎬',
      desc: m.description || '',
      votes: '',
    }
  }
  const clubPortal =
    world.placeOpen &&
    (world.zone === 'communities'
      ? 'browse'
      : world.zone === 'community'
        ? 'feed'
        : null)
  const clubMode = selected
    ? sharingMovie
      ? 'share'
      : null
    : openClubId
      ? 'club'
      : clubPortal
  const clubsVisible = clubMode && !createClubOpen && !profile.draft
  const { expire } = profile
  const handleClubError = useCallback(
    (error) => {
      if (error.status === 401) expire()
    },
    [expire],
  )
  const popupOpen = Boolean(
    selected ||
    friends.openFriend ||
    profile.draft ||
    catalogueOpen ||
    leaderboardOpen ||
    adminOpen ||
    createClubOpen ||
    clubMode,
  )
  const paused = popupOpen || world.placeOpen
  const { name, avatar, skin } = profile.profile

  // top-most first
  useEscapeKey([
    [createClubOpen, closeCreateClub],
    [clubsVisible, closeClubs],
    [leaderboardOpen, () => setLeaderboardOpen(false)],
    [selectedId !== null, () => setSelectedId(null)],
    [friends.openFriend, friends.closeFriend],
    [profile.draft, profile.close],
    [catalogueOpen, () => setCatalogueOpen(false)],
    [world.placeOpen, world.closePlace],
    [true, friends.closePanel],
  ])

  function closeCreateClub() {
    if (!creationInFlight.current) setCreateClubOpen(false)
  }

  function openCreateClub() {
    if (profile.pending) return
    friends.closePanel()
    if (!profile.session?.token) {
      profile.open()
      notify('Sign in to create a club')
      return
    }
    if (profile.draft) profile.close()
    setCreateClubOpen(true)
  }

  async function handleCreateClub(details) {
    if (creationInFlight.current) return
    creationInFlight.current = true
    setCreatingClub(true)
    try {
      const club = await createClub(details, profile.session.token)
      setCreateClubOpen(false)
      setOpenClubId(club.club_id)
      notify('Club created successfully!')
    } catch (error) {
      if (error.status === 401) {
        profile.expire()
        setCreateClubOpen(false)
        notify('Sign in to create a club')
      } else notify(error.message)
    } finally {
      creationInFlight.current = false
      setCreatingClub(false)
    }
  }

  function closeClubs() {
    if (sharingMovie) setSharingMovie(false)
    else if (openClubId) setOpenClubId(null)
    else world.closePlace()
  }

  function openPortalMovie(movie) {
    setPortalMovie(movie)
    setSelectedId(movie.id)
  }
  function openCard(card) {
    if (card.community) membership.toggleCommunity(card.community)
    else setSelectedId(card.movie.id)
  }

  function closePanelsOnOutsideClick(event) {
    if (!profile.draft && !friends.panelOpen) return
    // Panel toggles handle their own click, including switching between panels.
    if (
      event.target.closest(
        '#profile-panel, #friends-panel, [aria-controls="profile-panel"], [aria-controls="friends-panel"]',
      )
    )
      return
    if (profile.draft) profile.close()
    if (friends.panelOpen) friends.closePanel()
  }

  function toggleProfile() {
    if (profile.draft) profile.close()
    else {
      friends.closePanel()
      profile.open()
    }
  }

  async function copyReviewLink(movieId) {
    const url = new URL(window.location.pathname, window.location.origin)
    url.searchParams.set('clubMovie', movieId)
    try {
      await navigator.clipboard.writeText(url.href)
      notify('Review link copied')
    } catch {
      window.history.replaceState(window.history.state, '', url.href)
      notify('Copy the review link from the address bar')
    }
  }

  return (
    <div
      className={'mv-shell' + (paused ? ' covered' : '')}
      onClickCapture={closePanelsOnOutsideClick}
    >
      <MovieVerseWorld
        mapId={world.mapId}
        zone={world.zone}
        onPlaceChange={world.enterPlace}
        name={name}
        avatar={avatar}
        skin={skin}
        friends={friends.list}
        accepted={friends.accepted}
        paused={paused}
        onOpenFriend={friends.showFriend}
      />
      <div
        className={
          'walk-player-info mv-bottom-profile' +
          (profile.draft ? ' profile-open' : '')
        }
      >
        <div className="profile-slot" ref={setProfileSlot} />
        <MovieVerseXpPanel
          session={profile.session}
          avatar={avatar}
          revision={api.xpRevision}
          onProfile={toggleProfile}
          profileOpen={Boolean(profile.draft)}
          onSignOut={profile.signOut}
          pending={profile.pending}
          onLevelUp={(level) =>
            notify(`Level up! You are now level ${level}`, 'level-up')
          }
        />
      </div>

      <MovieVerseHud
        zones={zones}
        zone={world.zone}
        onZone={world.switchZone}
        search={search}
        onSearch={handleSearch}
        searchResults={catalogue.searchResults}
        actorResults={catalogue.actorResults}
        searchLoading={catalogue.searchLoading}
        hasMoreSearch={catalogue.hasMoreSearch}
        onPickMovie={(movie) => setSelectedId(movie.id)}
        onPickActor={pickActor}
        onLoadMoreSearch={catalogue.loadMoreSearch}
        activeGenre={filters.activeGenre}
        onGenre={filters.setActiveGenre}
        onCatalogue={() => setCatalogueOpen(true)}
        onLeaderboard={() => setLeaderboardOpen(true)}
        dataSource={catalogue.dataSource}
        loadError={catalogue.loadError}
        onFriends={() => {
          if (profile.pending) return
          if (profile.draft) {
            profile.close()
            friends.openPanel()
          } else friends.togglePanel()
        }}
        onCreateClub={openCreateClub}
        friendCount={friends.list.length}
        friendsOpen={friends.panelOpen && !profile.draft}
      />

      {friends.panelOpen && !profile.draft && (
        <MovieVerseFriendsPanel
          friends={friends.list}
          onAddFriend={friends.addFriend}
          onRemoveFriend={friends.removeFriend}
          friendRequests={friends.friendRequests}
          searchResults={friends.searchResults}
          onSearchFriend={friends.searchFriends}
          onRespondRequest={friends.respondRequest}
          invited={friends.invited}
          accepted={friends.accepted}
          declined={friends.declined}
          joined={membership.joined}
          linkedReview={Boolean(clubMovieId)}
          onClose={friends.closePanel}
          onInvite={friends.invite}
          onRespondToInvite={friends.respondToInvite}
          onOpenFriend={friends.showFriend}
          onToggleRoom={membership.toggleRoom}
        >
          <MovieVerseSharedReview
            movies={movies}
            dataSource={catalogue.dataSource}
            movieId={clubMovieId}
            onSelectMovie={setClubMovieId}
            signedIn={Boolean(profile.session)}
            onSignIn={profile.open}
            feedback={feedback}
            thread={thread}
            onCopyLink={copyReviewLink}
          />
        </MovieVerseFriendsPanel>
      )}

      {leaderboardOpen && (
        <MovieVerseXpLeaderboard
          token={profile.session?.token}
          onClose={() => setLeaderboardOpen(false)}
        />
      )}

      {world.placeOpen && !clubPortal && (
        <MovieVersePlaceStack
          favoriteMovies={favoriteMovies}
          zone={world.zone}
          stackMovies={stackMovies}
          watchlistMovies={watchlistMovies}
          communities={catalogue.communities}
          isMember={membership.isMember}
          apiFailed={catalogue.dataSource === 'error'}
          active={!popupOpen}
          onOpen={openCard}
          onClose={world.closePlace}
        />
      )}

      <MovieVersePopups
        profileSlot={profileSlot}
        onOpenAdmin={() => {
          profile.close()
          setAdminOpen(true)
        }}
        catalogueOpen={catalogueOpen}
        leaderboardOpen={leaderboardOpen}
        onCloseCatalogue={() => setCatalogueOpen(false)}
        catalogue={catalogue}
        filteredMovies={filters.filtered}
        friends={friends}
        selected={selected}
        onSelectMovie={(movie) => setSelectedId(movie.id)}
        onCloseMovie={() => setSelectedId(null)}
        onShareMovie={() => setSharingMovie(true)}
        feedback={feedback}
        watchlist={watchlist}
        favorites={favorites}
        reviewsFor={api.reviewsFor}
        profile={profile}
      />
      {adminOpen && (
        <AdminDashboard token={profile.session?.token} open={adminOpen} onClose={() => setAdminOpen(false)} />
      )}
      {createClubOpen && (
        <MovieVerseCreateClub
          onClose={closeCreateClub}
          onCreate={handleCreateClub}
          pending={creatingClub}
        />
      )}
      {clubsVisible && (
        <MovieVerseClubs
          key={`${profile.session?.profile.id ?? 'guest'}-${clubMode}-${openClubId ?? ''}`}
          mode={clubMode}
          clubId={openClubId}
          friends={friends}
          movie={selected}
          movies={movies}
          token={profile.session?.token}
          onClose={closeClubs}
          onClub={(id, message) => {
            setOpenClubId(id)
            if (message) notify(message)
          }}
          onMovie={openPortalMovie}
          onSignIn={() => {
            closeClubs()
            profile.open()
          }}
          onError={handleClubError}
          onClubExit={(message) => {
            closeClubs()
            notify(message)
          }}
        />
      )}
      <MovieVerseToast toast={toast} />
    </div>
  )
}
