import { useEffect, useState } from 'react'
import {
  deleteMyRating,
  deleteMyReview,
  fetchMyRating,
  fetchReviews,
  postRating,
  postReview,
  toReview,
} from '../api/reviews'

// reviews of the open movie + sending ratings and reviews.
// Sending needs a logged-in session (token), 401 = token expired → onExpired
export default function useMovieVerseApi({
  session,
  selectedId,
  notify,
  onExpired,
}) {
  const [reviewsByMovie, setReviewsByMovie] = useState({})
  const [reviewRevision, setReviewRevision] = useState(0)
  const [rating, setRating] = useState(null)
  const token = session?.token
  const [xpRevision, setXpRevision] = useState(0)

  useEffect(() => {
    if (selectedId === null) return
    let active = true
    fetchReviews(selectedId)
      .then((list) => {
        if (active) setReviewsByMovie((all) => ({ ...all, [selectedId]: list }))
      })
      .catch((error) => {
        if (active) notify('Could not load reviews: ' + error.message)
      })
    return () => {
      active = false
    }
  }, [selectedId, notify, reviewRevision])

  useEffect(() => {
    if (!token || selectedId === null) return
    let active = true
    fetchMyRating(selectedId, token)
      .then(({ score }) => {
        if (active) setRating({ token, movieId: selectedId, score })
      })
      .catch((error) => {
        if (active) notify('Could not load your rating: ' + error.message)
      })
    return () => {
      active = false
    }
  }, [selectedId, token, xpRevision, notify])

  async function save(action, success) {
    try {
      if (!session)
        throw new Error('Sign in from the profile button (bottom left) first.')
      const user = session.profile
      const { value, earned } = await action(user)
      setXpRevision((value) => value + 1)
      if (earned > 0) notify(`+${earned} XP`, 'xp')
      else if (earned < 0) notify(`−${Math.abs(earned)} XP`, 'xp')
      else notify(success)
      return value
    } catch (error) {
      if (error.status === 401) onExpired()
      notify('Save failed: ' + error.message)
      return null
    }
  }

  function sendRating(movie, score) {
    return save(async (user) => {
      const row = await postRating(movie.id, user.id, score, {
        token: session.token,
      })
      setRating({ token, movieId: movie.id, score: row.score })
      return { value: row.score, earned: row.xp_earned }
    }, 'Rating saved')
  }

  function sendReview(movie, body) {
    return save(async (user) => {
      const row = await postReview(movie.id, user.id, body, {
        token: session.token,
      })
      const review = toReview({ ...row, display_name: user.name })
      setReviewRevision((n) => n + 1)
      setReviewsByMovie((all) => ({
        ...all,
        [movie.id]: [review, ...(all[movie.id] || [])],
      }))
      return { value: review, earned: row.xp_earned }
    }, 'Review posted')
  }

  return {
    xpRevision,
    reviewRevision,
    myRatingFor: (id) =>
      rating?.token === token && rating?.movieId === id ? rating?.score : null,
    removeRating: (movie) =>
      save(async () => {
        const row = await deleteMyRating(movie.id, token)
        setRating({ token, movieId: movie.id, score: null })
        return { value: true, earned: row.xp_earned }
      }, 'Rating removed'),
    removeReview: (movie, id) =>
      save(async () => {
        const row = await deleteMyReview(movie.id, id, token)
        setReviewsByMovie((all) => ({
          ...all,
          [movie.id]: (all[movie.id] || []).filter(
            (review) => review.id !== id,
          ),
        }))
        setReviewRevision((n) => n + 1)
        return { value: true, earned: row.xp_earned }
      }, 'Review removed'),
    reviewsFor: (movieId) => reviewsByMovie[movieId] || [],
    sendRating,
    sendReview,
  }
}
