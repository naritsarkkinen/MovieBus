import pool from '../config/database.js';

async function getSummary(_req, res, next) {
  try {
    const { rows } = await pool.query(`
      SELECT r.id, 'movie' AS source, u.display_name AS name,
             r.tmdb_id AS movie_id, r.body AS detail, r.created_at
      FROM reviews r JOIN users u ON u.id = r.user_id
      UNION ALL
      SELECT r.id, 'club' AS source, u.display_name AS name,
             r.tmdb_id AS movie_id, r.body AS detail, r.created_at
      FROM club_reviews r JOIN users u ON u.id = r.user_id
      ORDER BY created_at DESC`);
    res.json({ reviews: rows });
  } catch (error) {
    next(error);
  }
}

async function deleteReview(req, res, next) {
  const { source, id } = req.params;
  const table = source === 'club' ? 'club_reviews' : source === 'movie' ? 'reviews' : null;
  if (!table || !/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) {
    return res.status(400).json({ error: 'Invalid review type or ID.' });
  }

  try {
    const result = await pool.query(`DELETE FROM ${table} WHERE id = $1`, [id]);
    if (!result.rowCount) return res.status(404).json({ error: 'Review not found.' });
    res.sendStatus(204);
  } catch (error) {
    next(error);
  }
}

export { getSummary, deleteReview };
