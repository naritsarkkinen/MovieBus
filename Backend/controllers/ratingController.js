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
    const client = await pool.connect();
    let result;
    try {
      await client.query('BEGIN');
      // Serialize saves for this pair because ratings has no unique index on it.
      await client.query('SELECT pg_advisory_xact_lock($1::int, $2::int)', values.slice(0, 2));
      result = await client.query(
        'UPDATE ratings SET score = $3 WHERE user_id = $1 AND tmdb_id = $2 RETURNING *, tmdb_id AS movie_id',
        values
      );
      if (!result.rowCount) {
        result = await client.query(
          'INSERT INTO ratings (user_id, tmdb_id, score) VALUES ($1, $2, $3) RETURNING *, tmdb_id AS movie_id',
          values
        );
      }
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
}

module.exports = { saveRating };
