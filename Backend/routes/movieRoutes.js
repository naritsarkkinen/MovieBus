import express from 'express';

import { getMovies, getMovieById, searchActors } from '../controllers/movieController.js';
import { getMovieReviews, createMovieReview, deleteMyReview } from '../controllers/reviewController.js';
import { saveRating, getMyRating, deleteMyRating } from '../controllers/ratingController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

function validateId(req, res, next, value, param) {
  if (!/^[1-9]\d*$/.test(value) || Number(value) > 2147483647) {
    const error = param === 'reviewId' ? 'Invalid review ID.' : 'Invalid TMDB movie ID.';
    return res.status(400).json({ error });
  }
  next();
}

router.param('id', validateId);
router.param('movieId', validateId);
router.param('reviewId', validateId);

router.get('/', getMovies);
router.get('/actors/search', searchActors);
router.get('/:id', getMovieById);

router.get('/:movieId/reviews', getMovieReviews);
router.post('/:movieId/reviews', requireAuth, createMovieReview);
router.delete('/:movieId/reviews/:reviewId', requireAuth, deleteMyReview);

router.post('/:movieId/ratings', requireAuth, saveRating);
router.get('/:movieId/ratings/me', requireAuth, getMyRating);
router.delete('/:movieId/ratings/me', requireAuth, deleteMyRating);

export default router;
