import { useMemo, useState } from 'react'
import './MovieVersePage.css'
import { zones } from '../data/MovieVerseData'
import { splitMovies } from '../data/MovieVerseWorldLayout'
import useMovieVerseApi from '../hooks/useMovieVerseApi'
import usePartyUserReviews from '../hooks/usePartyUserReviews'
import useSharedMovieThread from '../hooks/useSharedMovieThread'
import useToast from '../hooks/useToast'
import useEscapeKey from '../hooks/useEscapeKey'
import useMovieCatalogue from '../hooks/useMovieCatalogue'
import useMovieFilters from '../hooks/useMovieFilters'
import useMovieFeedback from '../hooks/useMovieFeedback'
import useWatchlist from '../hooks/useWatchlist'
import MovieVerseCreateClub from '../components/MovieVersaCreateClub'
import { createClub } from '../api/clubs'
import useFavorites from '../hooks/useFavorites'
import useCommunityMembership from '../hooks/useCommunityMembership'
import useProfileEditor from '../hooks/useProfileEditor'
import useFriends from '../hooks/useFriends'
import useWorldNavigation from '../hooks/useWorldNavigation'
import MovieVerseWorld from '../components/MovieVerseWorld'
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
  const profile = useProfileEditor(notify, () => setWorldVersion((version) => version + 1))
  // Start a fresh world on sign-out so the next account cannot see local drafts or lists.
  return <MovieVerseSession key={worldVersion} profile={profile} toast={toast} notify={notify} />
}

function MovieVerseSession({ profile, toast, notify }) {
  const [selectedId, setSelectedId] = useState(null)
  const [catalogueOpen, setCatalogueOpen] = useState(false)
  const [leaderboardOpen, setLeaderboardOpen] = useState(false)
  const [createClubOpen, setCreateClubOpen] = useState(false)
  const [clubMovieId, setClubMovieId] = useState(() =>
    new URLSearchParams(window.location.search).get('clubMovie') || '',
  )
  const [adminOpen, setAdminOpen] = useState(false)

 const friends = useFriends(
  notify,
  Boolean(clubMovieId),
  profile.session,
  profile.expire
)
  const catalogue = useMovieCatalogue({ selectedId, notify })
  const filters = useMovieFilters(catalogue.movies)
  const watchlist = useWatchlist(notify)
  const favorites = useFavorites(profile.session, notify, profile.expire)
  const membership = useCommunityMembership(notify, friends.accepted.size)
  const api = useMovieVerseApi({
    session: profile.session,
    onExpired: profile.expire,
    selectedId: catalogue.live ? selectedId : null,
    notify,
  })
  const feedback = useMovieFeedback({ api, refreshMovie: catalogue.refreshMovie })
  const userReviews = usePartyUserReviews({
    session: profile.session,
    active: friends.panelOpen && membership.joined,
    revision: api.lastPostedReviewId,
  })
  const world = useWorldNavigation({
    onStudio: profile.open,
    onRoom: friends.openPanel,
    onZoneSwitch: () => filters.setActiveGenre('All'),
  })

  const { movies } = catalogue
  const clubMovie = movies.find((movie) => String(movie.id) === clubMovieId)
  const thread = useSharedMovieThread(
    friends.panelOpen && membership.joined && clubMovie ? clubMovie.id : null,
    api.lastPostedReviewId,
  )
  
  const groups = useMemo(() => splitMovies(movies), [movies])
  const stackMovies = (groups[world.zone] || []).filter((m) => filters.visibleIds.has(m.id))
  const watchlistMovies = movies.filter((m) => watchlist.isSaved(m.id))
  const favoriteMovies = favorites.movies.map((m) => ({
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
}))
const selected = movies.find((m) => m.id === selectedId)
  || favoriteMovies.find((m) => m.id === selectedId)
  const popupOpen = Boolean(
  selected || friends.openFriend || profile.draft || catalogueOpen || leaderboardOpen || adminOpen || createClubOpen)
  const paused = popupOpen || world.placeOpen
  const { name, avatar, skin } = profile.profile

  // top-most first
  useEscapeKey([
    [leaderboardOpen, () => setLeaderboardOpen(false)],
    [selectedId !== null, () => setSelectedId(null)],
    [friends.openFriend, friends.closeFriend],
    [profile.draft, profile.close],
    [catalogueOpen, () => setCatalogueOpen(false)],
    [createClubOpen, () => setCreateClubOpen(false)],
    [world.placeOpen, world.closePlace],
    [true, friends.closePanel],
  ])

  async function handleCreateClub(details) {
  if (!profile.session?.token) {
    notify('Sign in to create a club')
    return
  }

  try {
    await createClub(details, profile.session.token)
    setCreateClubOpen(false)
    notify('Club created successfully!')
  } catch (error) {
    if (error.status === 401) profile.expire()
    else notify(error.message)
  }
}
  function openCard(card) {
    if (card.community) membership.toggleCommunity(card.community)
    else setSelectedId(card.movie.id)
  }

  function closePanelsOnOutsideClick(event) {
    if (!profile.draft && !friends.panelOpen) return
    // Panel toggles handle their own click, including switching between panels.
    if (event.target.closest('#profile-panel, #friends-panel, [aria-controls="profile-panel"], [aria-controls="friends-panel"]')) return
    if (profile.draft) profile.close()
    if (friends.panelOpen) friends.closePanel()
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
    <div className={'mv-shell' + (paused ? ' covered' : '')} onClickCapture={closePanelsOnOutsideClick}>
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

      <MovieVerseHud
        zones={zones}
        zone={world.zone}
        onZone={world.switchZone}
        search={filters.search}
        onSearch={filters.setSearch}
        searchResults={filters.filtered}
        onPickMovie={(movie) => setSelectedId(movie.id)}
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
        onCreateClub={() => {
  friends.closePanel()
  if (profile.draft) profile.close()
  setCreateClubOpen(true)
}}
        friendCount={friends.list.length}
        friendsOpen={friends.panelOpen && !profile.draft}
        name={name}
        avatar={avatar}
        profileOpen={Boolean(profile.draft)}
        onSignOut={profile.session ? profile.signOut : undefined}
        profilePending={profile.pending}
        onProfile={() => {
          if (profile.draft) profile.close()
          else {
            friends.closePanel()
            profile.open()
          }
        }}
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
          playerName={name}
          userReviews={userReviews}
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

      {leaderboardOpen && <MovieVerseXpLeaderboard onClose={() => setLeaderboardOpen(false)} />}

      {world.placeOpen && (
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
        feedback={feedback}
        watchlist={watchlist}
        favorites={favorites}
        reviewsFor={api.reviewsFor}
        profile={profile}
      />
{adminOpen && (
  <AdminDashboard
    open={adminOpen}
    onClose={() => setAdminOpen(false)}
  />
)}
{createClubOpen && (
  <MovieVerseCreateClub
    onClose={() => setCreateClubOpen(false)}
    onCreate={handleCreateClub}
  />
)}
      <MovieVerseToast message={toast} />
    </div>
  )
}
