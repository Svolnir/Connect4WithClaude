const express = require('express');
const User = require('../models/User');
const Game = require('../models/Game');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// Get user profile by ID
router.get('/:id', async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      id: user.id,
      username: user.username,
      rating: user.rating,
      gamesPlayed: user.games_played,
      gamesWon: user.games_won,
      gamesLost: user.games_lost,
      gamesDrawn: user.games_drawn,
      winRate: user.games_played > 0
        ? ((user.games_won / user.games_played) * 100).toFixed(1)
        : 0,
      createdAt: user.created_at
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// Get user's game history
router.get('/:id/games', async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);

    const games = await Game.getPlayerGames(userId, limit);

    res.json({
      games: games.map(game => ({
        id: game.id,
        player1: game.player1_username,
        player2: game.player2_username,
        winner: game.winner_username,
        status: game.status,
        totalMoves: game.total_moves,
        startedAt: game.started_at,
        endedAt: game.ended_at,
        isWin: game.winner_id === userId,
        isDraw: game.status === 'draw'
      }))
    });
  } catch (error) {
    console.error('Get user games error:', error);
    res.status(500).json({ error: 'Failed to fetch user games' });
  }
});

// Get user stats (detailed statistics)
router.get('/:id/stats', async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const recentGames = await Game.getPlayerGames(userId, 10);

    res.json({
      username: user.username,
      rating: user.rating,
      stats: {
        gamesPlayed: user.games_played,
        gamesWon: user.games_won,
        gamesLost: user.games_lost,
        gamesDrawn: user.games_drawn,
        winRate: user.games_played > 0
          ? ((user.games_won / user.games_played) * 100).toFixed(1)
          : 0
      },
      recentGames: recentGames.map(game => ({
        id: game.id,
        opponent: game.player1_id === userId
          ? game.player2_username
          : game.player1_username,
        result: game.status === 'draw'
          ? 'draw'
          : game.winner_id === userId ? 'win' : 'loss',
        endedAt: game.ended_at
      })),
      memberSince: user.created_at
    });
  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({ error: 'Failed to fetch user stats' });
  }
});

module.exports = router;
