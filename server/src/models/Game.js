const pool = require('../config/db');

const Game = {
  async create(player1Id, player2Id) {
    const emptyBoard = JSON.stringify(
      Array(6).fill(null).map(() => Array(7).fill(null))
    );

    const result = await pool.query(
      `INSERT INTO games (player1_id, player2_id, board_state, status)
       VALUES ($1, $2, $3, 'in_progress')
       RETURNING *`,
      [player1Id, player2Id, emptyBoard]
    );
    return result.rows[0];
  },

  async findById(id) {
    const result = await pool.query(
      `SELECT g.*,
              u1.username as player1_username,
              u2.username as player2_username
       FROM games g
       LEFT JOIN users u1 ON g.player1_id = u1.id
       LEFT JOIN users u2 ON g.player2_id = u2.id
       WHERE g.id = $1`,
      [id]
    );
    return result.rows[0];
  },

  async updateBoardState(gameId, boardState, totalMoves) {
    await pool.query(
      `UPDATE games
       SET board_state = $1, total_moves = $2
       WHERE id = $3`,
      [JSON.stringify(boardState), totalMoves, gameId]
    );
  },

  async endGame(gameId, winnerId, isDraw = false) {
    const status = isDraw ? 'draw' : 'completed';
    await pool.query(
      `UPDATE games
       SET status = $1, winner_id = $2, ended_at = CURRENT_TIMESTAMP
       WHERE id = $3`,
      [status, winnerId, gameId]
    );
  },

  async abandonGame(gameId) {
    await pool.query(
      `UPDATE games
       SET status = 'abandoned', ended_at = CURRENT_TIMESTAMP
       WHERE id = $1`,
      [gameId]
    );
  },

  async recordMove(gameId, playerId, column, moveNumber) {
    await pool.query(
      `INSERT INTO moves (game_id, player_id, column_played, move_number)
       VALUES ($1, $2, $3, $4)`,
      [gameId, playerId, column, moveNumber]
    );
  },

  async getGameMoves(gameId) {
    const result = await pool.query(
      `SELECT m.*, u.username
       FROM moves m
       JOIN users u ON m.player_id = u.id
       WHERE m.game_id = $1
       ORDER BY m.move_number`,
      [gameId]
    );
    return result.rows;
  },

  async getPlayerGames(playerId, limit = 20) {
    const result = await pool.query(
      `SELECT g.*,
              u1.username as player1_username,
              u2.username as player2_username,
              uw.username as winner_username
       FROM games g
       LEFT JOIN users u1 ON g.player1_id = u1.id
       LEFT JOIN users u2 ON g.player2_id = u2.id
       LEFT JOIN users uw ON g.winner_id = uw.id
       WHERE g.player1_id = $1 OR g.player2_id = $1
       ORDER BY g.started_at DESC
       LIMIT $2`,
      [playerId, limit]
    );
    return result.rows;
  },

  async getRecentGames(limit = 10) {
    const result = await pool.query(
      `SELECT g.*,
              u1.username as player1_username,
              u2.username as player2_username,
              uw.username as winner_username
       FROM games g
       LEFT JOIN users u1 ON g.player1_id = u1.id
       LEFT JOIN users u2 ON g.player2_id = u2.id
       LEFT JOIN users uw ON g.winner_id = uw.id
       WHERE g.status IN ('completed', 'draw')
       ORDER BY g.ended_at DESC
       LIMIT $1`,
      [limit]
    );
    return result.rows;
  }
};

module.exports = Game;
