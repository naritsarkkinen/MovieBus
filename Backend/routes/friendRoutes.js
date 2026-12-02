
const express = require('express')
const { requireAuth } = require('../middleware/authMiddleware')
const friends = require('../controllers/friendController')

const router = express.Router()

router.use(requireAuth)

router.get('/search', friends.search)
router.get('/requests', friends.requests)
router.get('/', friends.list)
router.post('/requests', friends.sendRequest)
router.patch('/requests/:id', friends.respond)
router.delete('/:id', friends.remove)

module.exports = router
