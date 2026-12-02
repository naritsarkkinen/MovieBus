const router = require('express').Router();

const {
    getMovies,
    getMovieById,
} = require('../controllers/movieController');

const {
    getMovieReviews,
    createMovieReview
} = require('../controllers/reviewController');

const { saveRating } = require('../controllers/ratingController');
const { requireAuth } = require('../middleware/authMiddleware');


function validateMovieId(req, res, next, value) {
  if (!/^[1-9]\d*$/.test(value) || Number(value) > 2147483647) {
    return res.status(400).json({ error: 'Invalid TMDB movie ID.' });
  }
  next();
}

router.param('id', validateMovieId);
router.param('movieId', validateMovieId);

router.get('/', getMovies);

router.get('/:id', getMovieById);

router.get('/:movieId/reviews', getMovieReviews);
router.post('/:movieId/reviews', requireAuth, createMovieReview);

router.post('/:movieId/ratings', requireAuth, saveRating);

module.exports = router;