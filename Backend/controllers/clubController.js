
const pool = require('../config/database');

async function createClub(req, res, next) {
  const name = String(req.body?.name || '').trim();
  const description = String(req.body?.description || '').trim();
  const maxMembers = Number(req.body?.max_members);

  if (name.length < 3 || name.length > 100 ||
      description.length > 1000 ||
      !Number.isInteger(maxMembers) || maxMembers < 2 || maxMembers > 100) {
    return res.status(400).json({ error: 'Invalid club details' });
  }

  const client = await pool.connect().catch(next);
  if (!client) return;

  try {
    await client.query('BEGIN');

    const { rows } = await client.query(
      `INSERT INTO clubs (name, description, max_members)
       VALUES ($1, $2, $3) RETURNING *`,
      [name, description, maxMembers]
    );

    await client.query(
      `INSERT INTO club_members (club_id, user_id, role, membership_status)
       VALUES ($1, $2, 'owner', 'active')`,
      [rows[0].club_id, req.user.id]
    );

    await client.query('COMMIT');
    res.status(201).json(rows[0]);
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
}

module.exports = { createClub };
