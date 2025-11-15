const express = require('express');
const router = express.Router();
const leaderboardController = require('../controllers/leaderboardController');
const { authenticate } = require('../middleware/auth');

// User leaderboard
router.get('/users', authenticate, leaderboardController.getUserLeaderboard);
router.get('/users/:userId/points', authenticate, leaderboardController.getUserPoints);

// Club leaderboard
router.get('/clubs', authenticate, leaderboardController.getClubLeaderboard);

module.exports = router;
