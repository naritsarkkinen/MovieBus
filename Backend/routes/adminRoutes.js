import express from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import { requireAdmin } from '../middleware/adminMiddleware.js';
import { getSummary, deleteClub, deleteReview, setBan } from '../controllers/adminController.js';

const router = express.Router();

router.use(requireAuth, requireAdmin);
router.get('/summary', getSummary);
router.delete('/clubs/:id', deleteClub);
router.delete('/reviews/:source/:id', deleteReview);
router.patch('/users/:id/ban', setBan);

export default router;
