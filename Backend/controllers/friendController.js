
import db from '../config/database.js'

const wrap = fn => (req, res, next) =>
  Promise.resolve().then(() => fn(req, res)).catch(next)

export const search = wrap(async (req, res) => {
  const q = String(req.query.q || '').trim()
  if (q.length < 2) return res.json([])
  const { rows } = await db.query(
    `SELECT id, display_name, avatar_emoji FROM users
     WHERE id <> $1 AND display_name ILIKE $2 LIMIT 20`,
    [req.user.id, `%${q}%`]
  )
  res.json(rows)
})

export const list = wrap(async (req, res) => {
  const { rows } = await db.query(
    `SELECT u.id, u.display_name, u.avatar_emoji FROM friendships f
     JOIN users u ON u.id = CASE WHEN f.user1_id = $1
       THEN f.user2_id ELSE f.user1_id END
     WHERE f.user1_id = $1 OR f.user2_id = $1`,
    [req.user.id]
  )
  res.json(rows)
})

export const requests = wrap(async (req, res) => {
  const { rows } = await db.query(
    `SELECT r.id, r.sender_id, r.receiver_id, u.display_name
     FROM friend_requests r JOIN users u
       ON u.id = CASE WHEN r.sender_id = $1
       THEN r.receiver_id ELSE r.sender_id END
     WHERE (r.sender_id = $1 OR r.receiver_id = $1)
       AND r.status = 'pending'`,
    [req.user.id]
  )
  res.json({
    incoming: rows.filter(r => r.receiver_id === req.user.id),
    outgoing: rows.filter(r => r.sender_id === req.user.id)
  })
})

export const sendRequest = wrap(async (req, res) => {
  const id = Number(req.body?.receiver_id)
  if (!Number.isInteger(id) || id < 1 || id > 2147483647 || id === req.user.id)
    return res.status(400).json({ error: 'Invalid user' })

  const { rows } = await db.query(
    `INSERT INTO friend_requests (sender_id, receiver_id)
     SELECT $1, $2 WHERE EXISTS (SELECT 1 FROM users WHERE id = $2)
       AND NOT EXISTS (
         SELECT 1 FROM friendships
         WHERE user1_id = LEAST($1, $2) AND user2_id = GREATEST($1, $2))
       AND NOT EXISTS (
         SELECT 1 FROM friend_requests
         WHERE sender_id = $2 AND receiver_id = $1 AND status = 'pending')
     ON CONFLICT (sender_id, receiver_id)
     DO UPDATE SET status = 'pending', responded_at = NULL
       WHERE friend_requests.status = 'rejected'
     RETURNING id`,
    [req.user.id, id]
  )
  if (!rows.length) return res.status(409).json({ error: 'Request unavailable' })
  res.status(201).json({ id: rows[0].id })
})

export const respond = wrap(async (req, res) => {
  const status = req.body?.status
  const id = Number(req.params.id)
  if (!Number.isInteger(id) || id < 1 || id > 2147483647 ||
      !['accepted', 'rejected'].includes(status))
    return res.status(400).json({ error: 'Invalid request' })

  const client = await db.connect()
  try {
    await client.query('BEGIN')
    const { rows } = await client.query(
      `SELECT sender_id, receiver_id FROM friend_requests
       WHERE id = $1 AND receiver_id = $2 AND status = 'pending'
       FOR UPDATE`,
      [id, req.user.id]
    )
    if (!rows.length) {
      await client.query('ROLLBACK')
      return res.status(404).json({ error: 'Request not found' })
    }
    if (status === 'accepted') {
      const { sender_id, receiver_id } = rows[0]
  await client.query(
  `INSERT INTO friendships (user1_id, user2_id)
   VALUES (
     LEAST($1::integer, $2::integer),
     GREATEST($1::integer, $2::integer)
   )
   ON CONFLICT (user1_id, user2_id) DO NOTHING`,
  [sender_id, receiver_id]
)
    }
    await client.query(
      `UPDATE friend_requests SET status = $1, responded_at = NOW()
       WHERE id = $2`,
      [status, id]
    )
    await client.query('COMMIT')
    res.json({ status })
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
})

export const remove = wrap(async (req, res) => {
  const id = Number(req.params.id)
  if (!Number.isInteger(id) || id < 1 || id > 2147483647)
    return res.status(400).json({ error: 'Invalid user' })

  await db.query(
    `DELETE FROM friendships
     WHERE user1_id = LEAST($1::int, $2::int)
       AND user2_id = GREATEST($1::int, $2::int)`,
    [req.user.id, id]
  )
  res.sendStatus(204)
})
