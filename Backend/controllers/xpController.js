const { loadScores } = require('../services/xpService');

async function getMyXp(req, res, next) {
  try {
    const [player] = await loadScores(req.user.id, false);
    res.json({ total_xp: player?.total_xp ?? 0 });
  } catch (error) {
    next(error);
  }
}

async function getFriendsLeaderboard(req, res, next) {
  try {
    res.json(await loadScores(req.user.id, true));
  } catch (error) {
    next(error);
  }
}

module.exports = { getMyXp, getFriendsLeaderboard };
