
import express from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import * as friends from '../controllers/friendController.js';

const router = express.Router()

router.use(requireAuth)

router.get('/search', friends.search)
router.get('/requests', friends.requests)
router.get('/', friends.list)
router.post('/requests', friends.sendRequest)
router.patch('/requests/:id', friends.respond)
router.delete('/:id', friends.remove)

export default router;
