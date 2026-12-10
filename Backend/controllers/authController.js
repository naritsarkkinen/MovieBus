import bcrypt from 'bcryptjs';
import pool from '../config/database.js';
import generateToken from '../utils/generateToken.js';
import authFailure from '../utils/authFailure.js';

async function signup(req, res, next) {
  let stage = 'AUTH_PASSWORD_HASH';
  try {
    const displayName = String(req.body?.display_name || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (displayName.length < 2 || displayName.length > 40) {
      return res.status(400).json({ error: 'Display name must be 2–40 characters.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 255) {
      return res.status(400).json({ error: 'A valid email address is required.' });
    }
    if (password.length < 8 || password.length > 72) {
      return res.status(400).json({ error: 'Password must be 8–72 characters.' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    stage = 'AUTH_DATABASE_WRITE';
    const result = await pool.query(
      `INSERT INTO users (display_name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, display_name, email, avatar_emoji, skin, created_at`,
      [displayName, email, passwordHash]
    );

    const user = result.rows[0];
    stage = 'AUTH_SIGNUP_TOKEN';
    res.status(201).json({
      message: 'Account created successfully.',
      token: generateToken(user),
      user
    });
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }
    next(authFailure(stage, error));
  }
}

async function login(req, res, next) {
  let stage = 'AUTH_DATABASE_READ';
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const result = await pool.query(
      `SELECT id, display_name, email, password_hash, avatar_emoji, skin, role, is_banned, created_at
       FROM users WHERE LOWER(email) = $1`,
      [email]
    );

    const user = result.rows[0];
    stage = 'AUTH_PASSWORD_VERIFY';
    if (!user || !user.password_hash || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    if (user.is_banned) {
      return res.status(403).json({ error: 'This account has been banned.' });
    }

    delete user.password_hash;
    stage = 'AUTH_TOKEN_SIGN';
    res.json({
      message: 'Login successful.',
      token: generateToken(user),
      user
    });
  } catch (error) {
    next(authFailure(stage, error));
  }
}

function getMe(req, res) {
  const { user } = req;
  const configuredEmail = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const isAdmin = user.role === 'admin' || Boolean(configuredEmail && user.email?.toLowerCase() === configuredEmail);
  res.json({ user: { ...user, is_admin: isAdmin } });
}

export { signup, login, getMe };
