import express from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import { requireAdmin } from '../middleware/adminMiddleware.js';
import { getSummary, deleteReview } from '../controllers/adminController.js';

const router = express.Router();

router.use(requireAuth, requireAdmin);
router.get('/summary', getSummary);
router.delete('/reviews/:source/:id', deleteReview);

export default router;
