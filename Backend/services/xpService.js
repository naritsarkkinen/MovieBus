const pool = require('../config/database');

async function loadScores(userId, includeFriends, client = pool, movieId = null) {
  const { rows } = await client.query(
    `WITH players AS (
       SELECT id, display_name FROM users WHERE id = $1
       UNION ALL
       SELECT u.id, u.display_name
       FROM friendships f
       JOIN users u ON u.id = CASE WHEN f.user1_id = $1 THEN f.user2_id ELSE f.user1_id END
       WHERE $2::boolean AND (f.user1_id = $1 OR f.user2_id = $1)
     ), actions AS (
       SELECT r.user_id, r.tmdb_id, 2 AS points FROM ratings r JOIN players p ON p.id = r.user_id
       WHERE $3::int IS NULL OR r.tmdb_id = $3
       UNION
       SELECT r.user_id, r.tmdb_id, 3 AS points FROM reviews r JOIN players p ON p.id = r.user_id
       WHERE $3::int IS NULL OR r.tmdb_id = $3
     ), movie_points AS (
       SELECT user_id, tmdb_id, SUM(points) AS points
       FROM actions GROUP BY user_id, tmdb_id
     ), scores AS (
       SELECT a.user_id, SUM(a.points + CASE WHEN EXISTS (
         SELECT 1 FROM friendships f
         WHERE (f.user1_id = a.user_id OR f.user2_id = a.user_id)
           AND (
             EXISTS (SELECT 1 FROM ratings r WHERE r.tmdb_id = a.tmdb_id AND r.user_id =
               CASE WHEN f.user1_id = a.user_id THEN f.user2_id ELSE f.user1_id END)
             OR EXISTS (SELECT 1 FROM reviews r WHERE r.tmdb_id = a.tmdb_id AND r.user_id =
               CASE WHEN f.user1_id = a.user_id THEN f.user2_id ELSE f.user1_id END)
           )
       ) THEN 2 ELSE 0 END) AS total_xp
       FROM movie_points a GROUP BY a.user_id
     )
     SELECT p.id AS user_id, p.display_name, COALESCE(s.total_xp, 0) AS total_xp
     FROM players p LEFT JOIN scores s ON s.user_id = p.id
     ORDER BY total_xp DESC, p.id`,
    [userId, includeFriends, movieId]
  );
  return rows.map(row => ({ ...row, total_xp: Number(row.total_xp) }));
}

async function saveWithMovieXp(userId, movieId, save) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    // Both actions share this movie lock so simultaneous friends' saves have a definite order.
    await client.query('SELECT pg_advisory_xact_lock($1::bigint)', [movieId]);
    const [before] = await loadScores(userId, false, client, movieId);
    const result = await save(client);
    const [after] = await loadScores(userId, false, client, movieId);
    await client.query('COMMIT');
    return { ...result.rows[0], xp_earned: after.total_xp - before.total_xp };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

module.exports = { loadScores, saveWithMovieXp };
