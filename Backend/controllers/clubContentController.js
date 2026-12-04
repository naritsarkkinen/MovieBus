const pool = require('../config/database');
const tmdb = require('../services/tmdbService');

const activeMember = (userParam) => `EXISTS (SELECT 1 FROM club_members
  WHERE club_id = $1 AND user_id = ${userParam} AND membership_status = 'active')`;

async function share(req, res) {
  const params = [req.params.id, req.params.movieId, req.user.id];
  const { rows: [access] } = await pool.query(
    `SELECT ${activeMember('$2')} AS allowed`, [params[0], params[2]]
  );
  if (!access.allowed) return res.status(403).json({ error: 'Active club membership is required.' });
  await tmdb.getMovieDetails(params[1]);
  const { rows: [result] } = await pool.query(`
    WITH authorized AS (SELECT ${activeMember('$3')} AS allowed),
    shared AS (
      INSERT INTO club_movies (club_id, tmdb_id)
      SELECT $1, $2 FROM authorized WHERE allowed
      ON CONFLICT DO NOTHING
    )
    SELECT allowed FROM authorized
  `, params);
  if (!result.allowed) return res.status(403).json({ error: 'Active club membership is required.' });
  res.sendStatus(204);
}

async function review(req, res) {
  const body = typeof req.body?.body === 'string' ? req.body.body.trim() : '';
  if (!body || body.length > 1500) {
    return res.status(400).json({ error: 'Review must be 1–1500 characters.' });
  }
  const { rowCount } = await pool.query(`
    INSERT INTO club_reviews (club_id, tmdb_id, user_id, body)
    SELECT $1, $2, $3, $4
    FROM club_movies WHERE club_id = $1 AND tmdb_id = $2 AND ${activeMember('$3')}
  `, [req.params.id, req.params.movieId, req.user.id, body]);
  if (!rowCount) return res.status(404).json({ error: 'Shared movie not found in your clubs.' });
  res.status(201).json({});
}

async function feed(req, res) {
  const { rows } = await pool.query(`
    WITH shared_movies AS (
      SELECT author.user_id, movie.tmdb_id, string_agg(DISTINCT c.name, ', ' ORDER BY c.name) AS club_name
      FROM club_members mine
      JOIN clubs c ON c.club_id = mine.club_id
      JOIN club_movies movie ON movie.club_id = c.club_id
      JOIN club_members author ON author.club_id = c.club_id AND author.membership_status = 'active'
      WHERE mine.user_id = $1 AND mine.membership_status = 'active'
      GROUP BY author.user_id, movie.tmdb_id
    ), visible_reviews AS (
      SELECT r.id, r.user_id, r.tmdb_id AS movie_id, r.body, r.created_at, u.display_name,
             NULL::integer AS club_id, shared.club_name
      FROM reviews r JOIN users u ON u.id = r.user_id
      LEFT JOIN shared_movies shared ON shared.user_id = r.user_id AND shared.tmdb_id = r.tmdb_id
      WHERE r.tmdb_id IS NOT NULL AND (
        r.user_id = $1 OR shared.user_id IS NOT NULL OR EXISTS (
          SELECT 1 FROM friendships f
          WHERE (f.user1_id = $1 AND f.user2_id = r.user_id)
             OR (f.user2_id = $1 AND f.user1_id = r.user_id)
        )
      )
      UNION ALL
      SELECT r.id, r.user_id, r.tmdb_id, r.body, r.created_at, u.display_name, c.club_id, c.name
      FROM club_reviews r JOIN users u ON u.id = r.user_id JOIN clubs c USING (club_id)
      JOIN club_members cm ON cm.club_id = c.club_id
      WHERE cm.user_id = $1 AND cm.membership_status = 'active'
      ORDER BY created_at DESC, club_id, id DESC
      LIMIT 100
    )
    SELECT r.id, r.movie_id, r.body, r.created_at, r.display_name, r.club_id, r.club_name,
           (SELECT max(score)::int FROM ratings
            WHERE user_id = r.user_id AND tmdb_id = r.movie_id AND score BETWEEN 1 AND 5) AS score
    FROM visible_reviews r
    ORDER BY r.created_at DESC, r.club_id, r.id DESC
  `, [req.user.id]);
  res.json(rows);
}

module.exports = { share, review, feed };

