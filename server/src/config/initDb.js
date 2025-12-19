require('dotenv').config();
const pool = require('./db');

const initDatabase = async () => {
  const client = await pool.connect();

  try {
    console.log('Initializing database schema...');

    // Create users table
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        games_played INT DEFAULT 0,
        games_won INT DEFAULT 0,
        games_lost INT DEFAULT 0,
        games_drawn INT DEFAULT 0,
        rating INT DEFAULT 1000
      );
    `);
    console.log('✓ Users table created');

    // Create games table
    await client.query(`
      CREATE TABLE IF NOT EXISTS games (
        id SERIAL PRIMARY KEY,
        player1_id INT REFERENCES users(id),
        player2_id INT REFERENCES users(id),
        winner_id INT REFERENCES users(id),
        status VARCHAR(20) DEFAULT 'in_progress',
        board_state TEXT,
        started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        ended_at TIMESTAMP,
        total_moves INT DEFAULT 0
      );
    `);
    console.log('✓ Games table created');

    // Create moves table (for replay feature)
    await client.query(`
      CREATE TABLE IF NOT EXISTS moves (
        id SERIAL PRIMARY KEY,
        game_id INT REFERENCES games(id) ON DELETE CASCADE,
        player_id INT REFERENCES users(id),
        column_played INT NOT NULL,
        move_number INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('✓ Moves table created');

    // Create indexes for better query performance
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_games_player1 ON games(player1_id);
      CREATE INDEX IF NOT EXISTS idx_games_player2 ON games(player2_id);
      CREATE INDEX IF NOT EXISTS idx_games_status ON games(status);
      CREATE INDEX IF NOT EXISTS idx_users_rating ON users(rating DESC);
      CREATE INDEX IF NOT EXISTS idx_users_games_won ON users(games_won DESC);
      CREATE INDEX IF NOT EXISTS idx_moves_game_id ON moves(game_id);
    `);
    console.log('✓ Indexes created');

    console.log('\nDatabase initialization complete!');
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
};

initDatabase().catch(console.error);
