const express = require('express');
const User = require('../models/User');
const Game = require('../models/Game');

const router = express.Router();

// Get top players by wins
router.get('/top', async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 10, 100);
    const players = await User.getTopByWins(limit);

    res.json({
      leaderboard: players.map((player, index) => ({
        rank: index + 1,
        id: player.id,
        username: player.username,
        gamesPlayed: player.games_played,
        gamesWon: player.games_won,
        gamesLost: player.games_lost,
        gamesDrawn: player.games_drawn,
        rating: player.rating,
        winRate: player.games_played > 0
          ? ((player.games_won / player.games_played) * 100).toFixed(1)
          : 0
      }))
    });
  } catch (error) {
    console.error('Leaderboard error:', error);
    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
});

// Get top players by rating (ELO)
router.get('/rating', async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 10, 100);
    const players = await User.getTopByRating(limit);

    res.json({
      leaderboard: players.map((player, index) => ({
        rank: index + 1,
        id: player.id,
        username: player.username,
        gamesPlayed: player.games_played,
        gamesWon: player.games_won,
        gamesLost: player.games_lost,
        gamesDrawn: player.games_drawn,
        rating: player.rating,
        winRate: player.games_played > 0
          ? ((player.games_won / player.games_played) * 100).toFixed(1)
          : 0
      }))
    });
  } catch (error) {
    console.error('Rating leaderboard error:', error);
    res.status(500).json({ error: 'Failed to fetch rating leaderboard' });
  }
});

// Get recent games
router.get('/recent-games', async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 10, 50);
    const games = await Game.getRecentGames(limit);

    res.json({
      games: games.map(game => ({
        id: game.id,
        player1: game.player1_username,
        player2: game.player2_username,
        winner: game.winner_username,
        status: game.status,
        totalMoves: game.total_moves,
        endedAt: game.ended_at
      }))
    });
  } catch (error) {
    console.error('Recent games error:', error);
    res.status(500).json({ error: 'Failed to fetch recent games' });
  }
});

module.exports = router;
