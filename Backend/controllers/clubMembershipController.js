const pool = require('../config/database');

const clubSummary = `
  SELECT c.club_id, c.name, c.description, c.is_public,
         COALESCE(c.max_members, 10) AS max_members, mine.role,
         (SELECT count(*)::int FROM club_members members
          WHERE members.club_id = c.club_id AND members.membership_status = 'active') AS member_count
  FROM clubs c
  LEFT JOIN club_members mine ON mine.club_id = c.club_id
    AND mine.user_id = $1 AND mine.membership_status = 'active'
`;

async function list(req, res) {
  const { rows } = await pool.query(clubSummary + ' WHERE c.is_public OR mine.role IS NOT NULL ORDER BY c.name, c.club_id', [req.user.id]);
  res.json(rows);
}

async function mine(req, res) {
  const { rows } = await pool.query(clubSummary + ' WHERE mine.role IS NOT NULL ORDER BY c.name, c.club_id', [req.user.id]);
  res.json(rows);
}

async function details(req, res) {
  const { rows: [club] } = await pool.query(clubSummary + ' WHERE c.club_id = $2 AND (c.is_public OR mine.role IS NOT NULL)', [req.user.id, req.params.id]);
  if (!club) return res.status(404).json({ error: 'Club not found.' });
  if (!club.role) return res.json(club);

  const params = [club.club_id, req.user.id];
  const active = `EXISTS (SELECT 1 FROM club_members WHERE club_id = $1
    AND user_id = $2 AND membership_status = 'active')`;
  const [{ rows: members }, { rows: movies }, { rows: reviews }] = await Promise.all([
    pool.query(`SELECT u.id, u.display_name, u.avatar_emoji, cm.role
      FROM club_members cm JOIN users u ON u.id = cm.user_id
      WHERE cm.club_id = $1 AND cm.membership_status = 'active' AND ${active}
      ORDER BY (cm.role = 'owner') DESC, u.display_name, u.id`, params),
    pool.query(`SELECT tmdb_id AS movie_id FROM club_movies WHERE club_id = $1 AND ${active} ORDER BY tmdb_id`, params),
    pool.query(`SELECT r.id, r.tmdb_id AS movie_id, r.body, r.created_at, u.display_name
      FROM club_reviews r JOIN users u ON u.id = r.user_id
      WHERE r.club_id = $1 AND ${active} ORDER BY r.created_at DESC, r.id DESC`, params),
  ]);
  res.json({ ...club, members, movies, reviews });
}

function fail(status, message) {
  throw Object.assign(new Error(message), { status });
}

// Serialize all capacity changes for a club behind its row lock.
async function withLockedClub(id, action) {
  const db = await pool.connect();
  let rollbackError;
  try {
    await db.query('BEGIN');
    const { rows: [club] } = await db.query('SELECT * FROM clubs WHERE club_id = $1 FOR UPDATE', [id]);
    if (!club) fail(404, 'Club not found.');
    await action(db, club);
    await db.query('COMMIT');
  } catch (error) {
    try {
      await db.query('ROLLBACK');
    } catch (failure) {
      rollbackError = failure;
    }
    throw error;
  } finally {
    db.release(rollbackError);
  }
}

async function addMember(db, club, userId) {
  const { rows: [membership] } = await db.query(
    'SELECT membership_status FROM club_members WHERE club_id = $1 AND user_id = $2',
    [club.club_id, userId]
  );
  if (membership?.membership_status === 'active') return;
  const { rows: [{ count }] } = await db.query(
    "SELECT count(*)::int FROM club_members WHERE club_id = $1 AND membership_status = 'active'",
    [club.club_id]
  );
  if (count >= (club.max_members ?? 10)) fail(409, 'This club is full.');
  await db.query(`INSERT INTO club_members (club_id, user_id, role, membership_status)
    VALUES ($1, $2, 'member', 'active')
    ON CONFLICT (club_id, user_id) DO UPDATE SET membership_status = 'active'`, [club.club_id, userId]);
}

async function join(req, res) {
  await withLockedClub(req.params.id, async (db, club) => {
    if (!club.is_public) fail(404, 'Club not found.');
    await addMember(db, club, req.user.id);
    await db.query("UPDATE club_invitations SET status = 'accepted' WHERE club_id = $1 AND user_id = $2 AND status = 'pending'",
      [club.club_id, req.user.id]);
  });
  res.sendStatus(204);
}

const eligibleFriends = `
  FROM friendships f
  JOIN users u ON u.id = CASE WHEN f.user1_id = $2 THEN f.user2_id ELSE f.user1_id END
  WHERE $2 IN (f.user1_id, f.user2_id)
    AND NOT EXISTS (SELECT 1 FROM club_members WHERE club_id = $1 AND user_id = u.id AND membership_status = 'active')
    AND NOT EXISTS (SELECT 1 FROM club_invitations WHERE club_id = $1 AND user_id = u.id AND status = 'pending')
`;

async function requireOwner(db, clubId, userId) {
  const { rowCount } = await db.query(
    "SELECT 1 FROM club_members WHERE club_id = $1 AND user_id = $2 AND role = 'owner' AND membership_status = 'active'",
    [clubId, userId]
  );
  if (!rowCount) fail(403, 'Only the club owner can do this.');
}

async function rename(req, res) {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  if (name.length < 3 || name.length > 100) {
    return res.status(400).json({ error: 'Club name must be 3–100 characters.' });
  }
  await withLockedClub(req.params.id, async (db, club) => {
    await requireOwner(db, club.club_id, req.user.id);
    await db.query('UPDATE clubs SET name = $2 WHERE club_id = $1', [club.club_id, name]);
  });
  res.sendStatus(204);
}

async function removeMember(req, res) {
  await withLockedClub(req.params.id, async (db, club) => {
    await requireOwner(db, club.club_id, req.user.id);
    await deleteMembership(db, club.club_id, req.params.userId);
  });
  res.sendStatus(204);
}

async function leave(req, res) {
  await withLockedClub(req.params.id, (db, club) => deleteMembership(db, club.club_id, req.user.id));
  res.sendStatus(204);
}

async function deleteMembership(db, clubId, userId) {
  const params = [clubId, userId];
  const { rowCount } = await db.query(
    "DELETE FROM club_members WHERE club_id = $1 AND user_id = $2 AND role <> 'owner' AND membership_status = 'active'",
    params
  );
  if (!rowCount) fail(409, 'Only active members other than the owner can leave or be removed.');
  await db.query('DELETE FROM club_invitations WHERE club_id = $1 AND user_id = $2', params);
}

async function removeClub(req, res) {
  await withLockedClub(req.params.id, async (db, club) => {
    await requireOwner(db, club.club_id, req.user.id);
    const params = [club.club_id];
    await db.query('DELETE FROM club_messages WHERE club_id = $1', params);
    await db.query('DELETE FROM club_members WHERE club_id = $1', params);
    await db.query('DELETE FROM clubs WHERE club_id = $1', params);
  });
  res.sendStatus(204);
}

async function eligible(req, res) {
  const params = [req.params.id, req.user.id];
  await requireOwner(pool, ...params);
  const { rows } = await pool.query(`SELECT DISTINCT u.id, u.display_name, u.avatar_emoji ${eligibleFriends}
    ORDER BY u.display_name, u.id`, params);
  res.json(rows);
}

async function invite(req, res) {
  const ids = req.body?.user_ids;
  if (!Array.isArray(ids) || !ids.length || ids.length > 100 ||
      ids.some(id => !Number.isInteger(id) || id < 1 || id > 2147483647)) {
    return res.status(400).json({ error: 'Choose between 1 and 100 friends.' });
  }

  await withLockedClub(req.params.id, async (db, club) => {
    await requireOwner(db, club.club_id, req.user.id);
    const recipients = [...new Set(ids)];
    const { rowCount } = await db.query(`
      INSERT INTO club_invitations (club_id, user_id)
      SELECT DISTINCT $1::integer, u.id ${eligibleFriends} AND u.id = ANY($3::int[])
      ON CONFLICT (club_id, user_id) DO UPDATE SET status = 'pending'
      WHERE club_invitations.status <> 'pending'
    `, [club.club_id, req.user.id, recipients]);
    if (rowCount !== recipients.length) fail(409, 'One or more friends are no longer eligible to invite.');
  });
  res.sendStatus(204);
}

async function invitations(req, res) {
  const { rows } = await pool.query(`
    SELECT i.id, c.club_id, c.name FROM club_invitations i JOIN clubs c USING (club_id)
    WHERE i.user_id = $1 AND i.status = 'pending' ORDER BY i.id DESC
  `, [req.user.id]);
  res.json(rows);
}

async function respond(req, res) {
  const status = req.body?.status;
  if (status !== 'accepted' && status !== 'declined') {
    return res.status(400).json({ error: 'Choose accepted or declined.' });
  }
  const params = [req.params.invitationId, req.user.id];
  const { rows: [invitation] } = await pool.query(
    'SELECT club_id FROM club_invitations WHERE id = $1 AND user_id = $2', params
  );
  if (!invitation) return res.status(404).json({ error: 'Invitation not found.' });
  await withLockedClub(invitation.club_id, async (db, club) => {
    const { rowCount } = await db.query(
      "UPDATE club_invitations SET status = $3 WHERE id = $1 AND user_id = $2 AND status = 'pending'",
      [...params, status]
    );
    if (!rowCount) fail(409, 'This invitation has already been answered.');
    if (status === 'accepted') await addMember(db, club, req.user.id);
  });
  res.json({ club_id: invitation.club_id });
}

module.exports = { list, mine, details, join, leave, eligible, invite, invitations, respond, rename, removeMember, removeClub };
