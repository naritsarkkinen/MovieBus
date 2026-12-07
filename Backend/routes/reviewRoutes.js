import express from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import { createMovieReview } from '../controllers/reviewController.js';

const router = express.Router();

router.post('/movies/:movieId', requireAuth, createMovieReview);

export default router;
