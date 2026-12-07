import pool from '../config/database.js';
import { saveWithMovieXp } from '../services/xpService.js';

import * as tmdb from '../services/tmdbService.js';

async function getMovieReviews(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT r.id, r.user_id, r.tmdb_id AS movie_id, r.body, r.created_at, u.display_name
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
      `SELECT r.id, r.user_id, r.tmdb_id AS movie_id, r.body, r.created_at
       FROM reviews r
       WHERE r.user_id = $1
       ORDER BY r.created_at DESC, r.id DESC
       LIMIT 30`,
      [req.user.id]
    );
    const ids = [...new Set(result.rows.map(row => row.movie_id).filter(Boolean))];
    const titles = new Map(await Promise.all(ids.map(async id => {
      try {
        return [id, (await tmdb.getMovieDetails(id)).title];
      } catch {
        return [id, null];
      }
    })));
    res.json(result.rows.map(row => ({
      ...row,
      title: titles.get(row.movie_id) || (row.movie_id ? `Movie #${row.movie_id}` : 'Unknown movie')
    })));
  } catch (error) {
    next(error);
  }
}

async function createMovieReview(req, res, next) {
  const body = String(req.body?.body || '').trim();
  if (body.length < 1 || body.length > 1500) {
    return res.status(400).json({ error: 'Review must be 1–1500 characters.' });
  }

  try {
    await tmdb.getMovieDetails(req.params.movieId);
    const saved = await saveWithMovieXp(req.user.id, req.params.movieId, client => client.query(
      `INSERT INTO reviews (user_id, tmdb_id, body)
       VALUES ($1, $2, $3)
       RETURNING *, tmdb_id AS movie_id`,
      [req.user.id, req.params.movieId, body]
    ));
    res.status(201).json(saved);
  } catch (error) {
    next(error);
  }
}

async function deleteMyReview(req, res, next) {
  try {
    const { movieId, reviewId } = req.params;
    const result = await saveWithMovieXp(req.user.id, movieId, client => client.query(
      'DELETE FROM reviews WHERE user_id = $1 AND tmdb_id = $2 AND id = $3',
      [req.user.id, movieId, reviewId]
    ));
    if (!result.rowCount) return res.status(404).json({ error: 'Review not found.' });
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export { getMovieReviews, getUserReviews, createMovieReview, deleteMyReview };
