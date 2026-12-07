import express from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import { getCommunities, createCommunity } from '../controllers/communityController.js';

const router = express.Router();

router.get('/', getCommunities);
router.post('/', requireAuth, createCommunity);

export default router;
