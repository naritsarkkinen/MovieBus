import express from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import { saveRating } from '../controllers/ratingController.js';

const router = express.Router();

router.post('/movies/:movieId', requireAuth, saveRating);

export default router;
