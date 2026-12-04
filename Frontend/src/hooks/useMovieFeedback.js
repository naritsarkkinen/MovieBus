import { useState } from 'react'

// my ratings + review drafts for the movie modal.
// api = useMovieVerseApi, refreshMovie = useMovieCatalogue
export default function useMovieFeedback({ api, refreshMovie }) {
  const [ratingPending, setRatingPending] = useState(false)
  const [reviewDrafts, setReviewDrafts] = useState({})
  const [reviewPending, setReviewPending] = useState(false)

  async function rate(movie, value) {
    if (ratingPending) return
    setRatingPending(true)
    try {
      const result = value === null ? await api.removeRating(movie) : await api.sendRating(movie, value)
      if (result === null) return
      await refreshMovie(movie.id)
    } finally {
      setRatingPending(false)
    }
  }

  function setDraft(movieId, value) {
    setReviewDrafts((drafts) => ({ ...drafts, [movieId]: value }))
  }

  async function saveReview(movie) {
    const draft = reviewDrafts[movie.id] || ''
    const body = draft.trim()
    if (!body || reviewPending) return
    setReviewPending(true)
    try {
      const posted = await api.sendReview(movie, body)
      // clear only if the user did not keep typing meanwhile
      if (posted) {
        setReviewDrafts((drafts) =>
          drafts[movie.id] === draft ? { ...drafts, [movie.id]: '' } : drafts,
        )
      }
    } finally {
      setReviewPending(false)
    }
  }

  return {
    myRatingFor: api.myRatingFor,
    async removeReview(movie, id) {
      if (reviewPending) return
      setReviewPending(true)
      try {
        await api.removeReview(movie, id)
      } finally {
        setReviewPending(false)
      }
    },
    draftFor: (movieId) => reviewDrafts[movieId] || '',
    setDraft,
    rate,
    saveReview,
    ratingPending,
    reviewPending,
  }
}
