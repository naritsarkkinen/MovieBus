const { saveWithMovieXp } = require('../services/xpService');
const pool = require('../config/database');
const tmdb = require('../services/tmdbService');

async function saveRating(req, res, next) {
  const score = Number(req.body?.score);
  if (!Number.isInteger(score) || score < 1 || score > 5) {
    return res.status(400).json({ error: 'Score must be an integer from 1 to 5.' });
  }

  try {
    const movie = await tmdb.getMovieDetails(req.params.movieId);
    const values = [req.user.id, movie.id, score];
    const saved = await saveWithMovieXp(req.user.id, movie.id, async client => {
      const result = await client.query(
        'UPDATE ratings SET score = $3 WHERE user_id = $1 AND tmdb_id = $2 RETURNING *, tmdb_id AS movie_id',
        values
      );
      if (result.rowCount) return result;
      return client.query(
        'INSERT INTO ratings (user_id, tmdb_id, score) VALUES ($1, $2, $3) RETURNING *, tmdb_id AS movie_id',
        values
      );
    });
    res.status(201).json(saved);
  } catch (error) {
    next(error);
  }
}

async function getMyRating(req, res, next) {
  try {
    const { rows } = await pool.query(
      'SELECT score FROM ratings WHERE user_id = $1 AND tmdb_id = $2',
      [req.user.id, req.params.movieId]
    );
    res.json({ score: rows[0]?.score ?? null });
  } catch (error) {
    next(error);
  }
}

async function deleteMyRating(req, res, next) {
  try {
    const movieId = req.params.movieId;
    const result = await saveWithMovieXp(req.user.id, movieId, client => client.query(
      'DELETE FROM ratings WHERE user_id = $1 AND tmdb_id = $2',
      [req.user.id, movieId]
    ));
    res.json(result);
  } catch (error) {
    next(error);
  }
}

module.exports = { saveRating, getMyRating, deleteMyRating };
