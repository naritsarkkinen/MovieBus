const router = require('express').Router();
const { requireAuth } = require('../middleware/authMiddleware');
const { createClub } = require('../controllers/clubController');
const clubs = require('../controllers/clubMembershipController');
const content = require('../controllers/clubContentController');
const messages = require('../controllers/clubMessageController');

router.use(requireAuth);
router.param('id', validateId);
router.param('movieId', validateId);
router.param('invitationId', validateId);
router.param('userId', validateId);

function validateId(req, res, next, value) {
  if (!/^[1-9]\d*$/.test(value) || Number(value) > 2147483647) {
    return res.status(400).json({ error: 'Invalid ID.' });
  }
  next();
}

router.get('/', clubs.list);
router.post('/', createClub);
router.get('/mine', clubs.mine);
router.get('/feed', content.feed);
router.get('/invitations', clubs.invitations);
router.patch('/invitations/:invitationId', clubs.respond);
router.get('/:id', clubs.details);
router.get('/:id/messages', messages.list);
router.post('/:id/messages', messages.create);
router.patch('/:id', clubs.rename);
router.delete('/:id', clubs.removeClub);
router.delete('/:id/members/:userId', clubs.removeMember);
router.post('/:id/join', clubs.join);
router.delete('/:id/membership', clubs.leave);
router.get('/:id/invitations/eligible', clubs.eligible);
router.post('/:id/invitations', clubs.invite);
router.post('/:id/movies/:movieId', content.share);
router.post('/:id/movies/:movieId/reviews', content.review);

module.exports = router;
