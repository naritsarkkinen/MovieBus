
const router = require('express').Router();
const { requireAuth } = require('../middleware/authMiddleware');
const { createClub } = require('../controllers/clubController');

router.post('/', requireAuth, createClub);

module.exports = router;
