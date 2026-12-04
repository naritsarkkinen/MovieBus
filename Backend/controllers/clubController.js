
const pool = require('../config/database');

async function createClub(req, res, next) {
  const { name: rawName, description: rawDescription = '', max_members: maxMembers = 10 } = req.body ?? {};
  const name = typeof rawName === 'string' ? rawName.trim() : '';
  const description = typeof rawDescription === 'string' ? rawDescription.trim() : null;

  if (name.length < 3 || name.length > 100) {
    return res.status(400).json({ error: 'Club name must be 3–100 characters.' });
  }
  if (description === null || description.length > 1000) {
    return res.status(400).json({ error: 'Description must be text of at most 1,000 characters.' });
  }
  if (!Number.isInteger(maxMembers) || maxMembers < 2 || maxMembers > 100) {
    return res.status(400).json({ error: 'Maximum members must be a whole number between 2 and 100.' });
  }

  const client = await pool.connect().catch(next);
  if (!client) return;

  let rollbackError;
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
    try {
      await client.query('ROLLBACK');
    } catch (failure) {
      rollbackError = failure;
    }
    next(error);
  } finally {
    client.release(rollbackError);
  }
}

module.exports = { createClub };
