
const pool = require('../config/database');
const tmdb = require('../services/tmdbService');

async function getMovieReviews(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT
         r.id,
         r.user_id,
         r.tmdb_id AS movie_id,
         r.body,
         r.created_at,
         u.display_name
       FROM reviews r
       JOIN users u ON u.id = r.user_id
       WHERE r.tmdb_id = $1
       ORDER BY r.created_at DESC`,
      [req.params.movieId]
    );

    res.json(result.rows);
  } catch (error) {
    next(error);
  }
}

async function getUserReviews(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT
         r.id,
         r.user_id,
         r.tmdb_id AS movie_id,
         r.body,
         r.created_at
       FROM reviews r
       WHERE r.user_id = $1
       ORDER BY r.created_at DESC, r.id DESC
       LIMIT 30`,
      [req.user.id]
    );

    const ids = [
      ...new Set(result.rows.map(row => row.movie_id).filter(Boolean))
    ];

    const titles = new Map(
      await Promise.all(
        ids.map(async id => {
          try {
            const movie = await tmdb.getMovieDetails(id);
            return [id, movie.title];
          } catch {
            return [id, null];
          }
        })
      )
    );

    res.json(
      result.rows.map(row => ({
        ...row,
        title:
          titles.get(row.movie_id) ||
          (row.movie_id ? `Movie #${row.movie_id}` : 'Unknown movie')
      }))
    );

  } catch (error) {
    next(error);
  }
}

async function createMovieReview(req, res, next) {
  const body = String(req.body?.body || '').trim();

  if (body.length < 1 || body.length > 1500) {
    return res.status(400).json({
      error: 'Review must be 1–1500 characters.'
    });
  }

  try {
    const movieId = Number(req.params.movieId);

    // Verify that the movie exists in TMDB.
    await tmdb.getMovieDetails(movieId);

    // Prevent duplicate reviews.
    const existingReview = await pool.query(
      `SELECT id
       FROM reviews
       WHERE user_id = $1 AND tmdb_id = $2`,
      [req.user.id, movieId]
    );

    if (existingReview.rows.length > 0) {
      return res.status(409).json({
        error: 'You have already reviewed this movie.'
      });
    }

    // Save the review without saving the movie itself.
    const result = await pool.query(
      `INSERT INTO reviews (user_id, tmdb_id, body)
       VALUES ($1, $2, $3)
       RETURNING *, tmdb_id AS movie_id`,
      [req.user.id, movieId, body]
    );

    res.status(201).json(result.rows[0]);

  } catch (error) {
    next(error);
  }
}

module.exports = {
  getMovieReviews,
  getUserReviews,
  createMovieReview
};
