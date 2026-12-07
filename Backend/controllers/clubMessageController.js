const pool = require('../config/database');

const MAX_MESSAGE_LENGTH = 1000;

async function requireActiveMember(clubId, userId) {
  const { rowCount } = await pool.query(
    `SELECT 1 FROM club_members
     WHERE club_id = $1 AND user_id = $2 AND membership_status = 'active'`,
    [clubId, userId]
  );
  if (!rowCount) {
    throw Object.assign(new Error('You must be an active club member.'), { status: 403 });
  }
}

const messageSelect = `
  SELECT m.message_id AS id, m.club_id, m.user_id, m.content AS body, m.created_at,
         u.display_name, u.avatar_emoji
  FROM club_messages m
  JOIN users u ON u.id = m.user_id
`;

async function list(req, res, next) {
  try {
    await requireActiveMember(req.params.id, req.user.id);
    const { rows } = await pool.query(
      messageSelect + `
       WHERE m.club_id = $1
       ORDER BY m.created_at DESC, m.message_id DESC
       LIMIT 100`,
      [req.params.id]
    );
    res.json(rows.reverse());
  } catch (error) {
    next(error);
  }
}

async function create(req, res, next) {
  const body = typeof req.body?.body === 'string' ? req.body.body.trim() : '';
  if (!body || body.length > MAX_MESSAGE_LENGTH) {
    return res.status(400).json({
      error: `Message must be between 1 and ${MAX_MESSAGE_LENGTH} characters.`
    });
  }

  try {
    await requireActiveMember(req.params.id, req.user.id);
    const { rows: [{ id }] } = await pool.query(
      `INSERT INTO club_messages (club_id, user_id, content)
       VALUES ($1, $2, $3)
       RETURNING message_id AS id`,
      [req.params.id, req.user.id, body]
    );
    const { rows: [message] } = await pool.query(
      messageSelect + ' WHERE m.message_id = $1',
      [id]
    );
    res.status(201).json(message);
  } catch (error) {
    next(error);
  }
}

module.exports = { list, create };
