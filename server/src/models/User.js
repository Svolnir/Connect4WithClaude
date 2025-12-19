const pool = require('../config/db');
const bcrypt = require('bcrypt');

const SALT_ROUNDS = 10;

const User = {
  async create(username, email, password) {
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const result = await pool.query(
      `INSERT INTO users (username, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, username, email, created_at, rating`,
      [username, email, passwordHash]
    );
    return result.rows[0];
  },

  async findByEmail(email) {
    const result = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );
    return result.rows[0];
  },

  async findByUsername(username) {
    const result = await pool.query(
      'SELECT * FROM users WHERE username = $1',
      [username]
    );
    return result.rows[0];
  },

  async findById(id) {
    const result = await pool.query(
      `SELECT id, username, email, created_at, games_played,
              games_won, games_lost, games_drawn, rating
       FROM users WHERE id = $1`,
      [id]
    );
    return result.rows[0];
  },

  async verifyPassword(user, password) {
    return bcrypt.compare(password, user.password_hash);
  },

  async updateStats(userId, won, isDraw = false) {
    if (isDraw) {
      await pool.query(
        `UPDATE users
         SET games_played = games_played + 1,
             games_drawn = games_drawn + 1
         WHERE id = $1`,
        [userId]
      );
    } else if (won) {
      await pool.query(
        `UPDATE users
         SET games_played = games_played + 1,
             games_won = games_won + 1
         WHERE id = $1`,
        [userId]
      );
    } else {
      await pool.query(
        `UPDATE users
         SET games_played = games_played + 1,
             games_lost = games_lost + 1
         WHERE id = $1`,
        [userId]
      );
    }
  },

  async updateRating(userId, newRating) {
    await pool.query(
      'UPDATE users SET rating = $1 WHERE id = $2',
      [newRating, userId]
    );
  },

  async getTopByWins(limit = 10) {
    const result = await pool.query(
      `SELECT id, username, games_played, games_won, games_lost,
              games_drawn, rating
       FROM users
       WHERE games_played > 0
       ORDER BY games_won DESC, rating DESC
       LIMIT $1`,
      [limit]
    );
    return result.rows;
  },

  async getTopByRating(limit = 10) {
    const result = await pool.query(
      `SELECT id, username, games_played, games_won, games_lost,
              games_drawn, rating
       FROM users
       WHERE games_played > 0
       ORDER BY rating DESC, games_won DESC
       LIMIT $1`,
      [limit]
    );
    return result.rows;
  }
};

module.exports = User;
