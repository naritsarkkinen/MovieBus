
import 'dotenv/config';

import express from 'express';
import cors from 'cors';
import pool from './config/database.js';

import authRoutes from './routes/authRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import userRoutes from './routes/userRoutes.js';
import friendRoutes from './routes/friendRoutes.js';
import movieRoutes from './routes/movieRoutes.js';
import communityRoutes from './routes/communityRoutes.js';
import clubRoutes from './routes/clubRoutes.js';
import createFavoriteRoutes from './routes/favoriteRoutes.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';
import { requireAuth } from './middleware/authMiddleware.js';
import { getFriendsLeaderboard } from './controllers/xpController.js';

const app = express();
const port = process.env.PORT || 4000;

const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map(origin => origin.trim());

app.use(cors({
  origin(origin, callback) {
    // Allow server-to-server requests and local tools without an Origin header.
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);

    const error = new Error(
      'This website address is not allowed by the API. Check CLIENT_ORIGIN on the backend.'
    );
    error.status = 403;
    error.publicCode = 'ORIGIN_DENIED';
    return callback(error);
  }
}));

console.log('Allowed origins:', allowedOrigins);

app.use(express.json({ limit: '1mb' }));

app.get('/api/health', async (_req, res, next) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (error) {
    next(error);
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/users', userRoutes);
app.get('/api/leaderboards/xp', requireAuth, getFriendsLeaderboard);
app.use('/api/movies', movieRoutes);
app.use('/api/communities', communityRoutes);
app.use('/api/friends', friendRoutes);
app.use('/api/favorites', createFavoriteRoutes(pool, requireAuth));
app.use('/api/watchlist', createFavoriteRoutes(pool, requireAuth, 'watchlist'));
app.use('/api/clubs', clubRoutes);

app.use(notFound);
app.use(errorHandler);

app.listen(port, async (listenError) => {
  if (listenError) {
    console.error(listenError.code === 'EADDRINUSE'
      ? `Port ${port} is already in use. Check whether the MovieBus API is already running.`
      : `MovieBus API could not start: ${listenError.message}`);
    process.exitCode = 1;
    return;
  }

  console.log(`MovieBus API listening on port ${port}`);

  try {
    await pool.query('SELECT 1');
    console.log('Database connected');
  } catch (error) {
    console.error('Database connection failed:', error.message);
  }
});
