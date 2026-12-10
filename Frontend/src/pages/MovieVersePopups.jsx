import { createPortal } from 'react-dom'
import MovieVerseCatalogue from '../components/MovieVerseCatalogue'
import MovieVerseFriendModal from '../components/MovieVerseFriendModal'
import MovieVerseMovieModal from '../components/MovieVerseMovieModal'
import MovieVerseProfileModal from '../components/MovieVerseProfileModal'
import { API_FAILED_TEXT } from '../data/MovieVersePlaces'
import useAdminAccess from '../hooks/useAdminAccess'

// the big popups on top of the world:
// catalogue, one friend, one movie, and Avatar Studio
export default function MovieVersePopups(props) {
  const profilePopup = props.profile.draft && <ProfilePopup profile={props.profile} onOpenAdmin={props.onOpenAdmin} />
  return (
    <>
      {props.catalogueOpen && <CataloguePopup {...props} />}
      {props.friends.openFriend && <FriendPopup friends={props.friends} />}
      {props.selected && <MoviePopup {...props} />}
      {props.profileSlot ? createPortal(profilePopup, props.profileSlot) : profilePopup}
    </>
  )
}

function CataloguePopup({ catalogue, filteredMovies, selected, friends, profile, leaderboardOpen, onSelectMovie, onCloseCatalogue }) {
  const apiFailed = catalogue.dataSource === 'error'
  // another popup on top → catalogue keys do nothing
  const onTop = !selected && !friends.openFriend && !profile.draft && !leaderboardOpen
  return (
    <MovieVerseCatalogue
      movies={filteredMovies}
      emptyText={apiFailed ? API_FAILED_TEXT : 'No movies found. Try another search or genre.'}
      active={onTop}
      onOpen={onSelectMovie}
      onClose={onCloseCatalogue}
      hasMore={catalogue.hasMoreSearch}
      loadingMore={catalogue.searchLoading}
      onLoadMore={catalogue.loadMoreSearch}
    />
  )
}

function FriendPopup({ friends }) {
  return (
    <MovieVerseFriendModal
      friend={friends.openFriend}
      invited={friends.invited.has(friends.openFriend.name)}
      accepted={friends.accepted.has(friends.openFriend.name)}
      declined={friends.declined.has(friends.openFriend.name)}
      onInvite={friends.invite}
      onWave={friends.wave}
      onClose={friends.closeFriend}
    />
  )
}

function MoviePopup({ selected, feedback, watchlist, favorites, reviewsFor, profile, onCloseMovie, onShareMovie }) {
  return (
    <MovieVerseMovieModal
      movie={selected}
      myRating={feedback.myRatingFor(selected.id)}
      currentUserId={profile.session?.profile.id}
      onRemoveRating={() => feedback.rate(selected, null)}
      onRemoveReview={id => feedback.removeReview(selected, id)}
      inWatchlist={watchlist.isSaved(selected.id)}
      inFavorites={favorites.isFavorite(selected.id)}
      onToggleFavorite={() => favorites.toggle(selected.id)}
      review={feedback.draftFor(selected.id)}
      onReviewChange={(value) => feedback.setDraft(selected.id, value)}
      onRate={n => feedback.rate(selected, n)}
      onToggleWatchlist={() => watchlist.toggleWatchlist(selected.id)}
      onSaveReview={() => feedback.saveReview(selected)}
      ratingPending={feedback.ratingPending}
      reviewPending={feedback.reviewPending}
      reviews={reviewsFor(selected.id)}
      onShareMovie={onShareMovie}
      onClose={onCloseMovie}
    />
  )
}

export function ProfilePopup({ profile, onOpenAdmin }) {
  const isAdmin = useAdminAccess(profile.session?.token)

  return (
    <MovieVerseProfileModal
      {...profile.draft}
      onOpenAdmin={isAdmin ? onOpenAdmin : undefined}
      signedIn={Boolean(profile.session)}
      onAuthenticate={profile.signIn}
      onName={(value) => profile.change('name', value)}
      onAvatar={(value) => profile.change('avatar', value)}
      onSkin={(value) => profile.change('skin', value)}
      onSave={profile.save}
      pending={profile.pending}
      onClose={profile.close}
    />
  )
}
