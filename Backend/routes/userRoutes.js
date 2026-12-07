import express from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import { getUserById, updateProfile } from '../controllers/userController.js';
import { getUserReviews } from '../controllers/reviewController.js';

import { getMyXp } from '../controllers/xpController.js';

const router = express.Router();

router.get('/me/xp', requireAuth, getMyXp);
router.get('/:id', getUserById);

function onlyOwnProfile(req, res, next) {
  if (String(req.user.id) !== String(req.params.id)) {
    return res.status(403).json({ error: 'This action is only available to the profile owner.' });
  }
  next();
}

router.get('/:id/reviews', requireAuth, onlyOwnProfile, getUserReviews);
router.patch('/:id', requireAuth, onlyOwnProfile, updateProfile);
router.patch('/:id/avatar', requireAuth, onlyOwnProfile, updateProfile);

export default router;
