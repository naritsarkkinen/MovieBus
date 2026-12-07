import pool from '../config/database.js';

async function getSummary(req, res, next) {
  try {
    const [users, clubs, reviews] = await Promise.all([
      pool.query(`SELECT id, display_name, email, role, is_banned, banned_reason
        FROM users ORDER BY id DESC`),
      pool.query(`SELECT c.club_id AS id, c.name, c.description, c.is_public,
        (SELECT count(*)::int FROM club_members cm
         WHERE cm.club_id = c.club_id AND cm.membership_status = 'active') AS member_count
        FROM clubs c ORDER BY c.club_id DESC`),
      pool.query(`
        SELECT r.id, 'movie' AS source, r.user_id, u.display_name AS name,
               r.tmdb_id AS movie_id, r.body AS detail, r.created_at
        FROM reviews r JOIN users u ON u.id = r.user_id
        UNION ALL
        SELECT r.id, 'club' AS source, r.user_id, u.display_name AS name,
               r.tmdb_id AS movie_id, r.body AS detail, r.created_at
        FROM club_reviews r JOIN users u ON u.id = r.user_id
        ORDER BY created_at DESC`),
    ]);

    res.json({
      users: users.rows,
      clubs: clubs.rows,
      reviews: reviews.rows,
      stats: {
        users: users.rowCount,
        bannedUsers: users.rows.filter(user => user.is_banned).length,
        clubs: clubs.rowCount,
        reviews: reviews.rowCount,
      },
    });
  } catch (error) {
    next(error);
  }
}

async function deleteClub(req, res, next) {
  const db = await pool.connect();
  try {
    await db.query('BEGIN');
    await db.query('DELETE FROM club_messages WHERE club_id = $1', [req.params.id]);
    await db.query('DELETE FROM club_members WHERE club_id = $1', [req.params.id]);
    await db.query('DELETE FROM club_invitations WHERE club_id = $1', [req.params.id]);
    const result = await db.query('DELETE FROM clubs WHERE club_id = $1', [req.params.id]);
    if (!result.rowCount) {
      await db.query('ROLLBACK');
      return res.status(404).json({ error: 'Club not found.' });
    }
    await db.query('COMMIT');
    res.sendStatus(204);
  } catch (error) {
    await db.query('ROLLBACK').catch(() => {});
    next(error);
  } finally {
    db.release();
  }
}

async function deleteReview(req, res, next) {
  try {
    const table = req.params.source === 'club' ? 'club_reviews' :
      req.params.source === 'movie' ? 'reviews' : null;
    if (!table) return res.status(400).json({ error: 'Invalid review type.' });

    const result = await pool.query(`DELETE FROM ${table} WHERE id = $1`, [req.params.id]);
    if (!result.rowCount) return res.status(404).json({ error: 'Review not found.' });
    res.sendStatus(204);
  } catch (error) {
    next(error);
  }
}

async function setBan(req, res, next) {
  try {
    const banned = req.body?.banned;
    if (typeof banned !== 'boolean') {
      return res.status(400).json({ error: 'The banned value must be true or false.' });
    }
    if (Number(req.params.id) === req.user.id) {
      return res.status(400).json({ error: 'You cannot ban your own account.' });
    }

    const result = await pool.query(`
      UPDATE users
      SET is_banned = $2,
          banned_at = CASE WHEN $2 THEN now() ELSE NULL END,
          banned_reason = CASE WHEN $2 THEN NULLIF(trim($3), '') ELSE NULL END
      WHERE id = $1 AND role <> 'admin'
      RETURNING id, display_name, email, role, is_banned, banned_reason
    `, [req.params.id, banned, String(req.body?.reason || '')]);

    if (!result.rowCount) return res.status(404).json({ error: 'User not found or cannot be banned.' });
    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
}

export { getSummary, deleteClub, deleteReview, setBan };
