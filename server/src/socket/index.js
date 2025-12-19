const { socketAuthMiddleware } = require('../middleware/auth');
const { setupLobbyHandlers } = require('./lobbyHandler');
const { setupGameHandlers } = require('./gameHandler');

// Store active games and waiting players
const gameState = {
  waitingPlayers: new Map(), // socketId -> user
  activeGames: new Map(),    // gameId -> game state
  playerToGame: new Map(),   // odGames socketId -> gameId
  socketToUser: new Map()    // socketId -> user
};

const initializeSocket = (io) => {
  // Apply authentication middleware
  io.use(socketAuthMiddleware);

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.user.username} (${socket.id})`);

    // Store user reference
    gameState.socketToUser.set(socket.id, socket.user);

    // Send connection confirmation
    socket.emit('connected', {
      message: 'Connected to game server',
      user: {
        id: socket.user.id,
        username: socket.user.username
      }
    });

    // Setup handlers
    setupLobbyHandlers(io, socket, gameState);
    setupGameHandlers(io, socket, gameState);

    // Handle disconnection
    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.user.username}`);

      // Remove from waiting queue
      gameState.waitingPlayers.delete(socket.id);

      // Handle active game abandonment
      const gameId = gameState.playerToGame.get(socket.id);
      if (gameId) {
        const game = gameState.activeGames.get(gameId);
        if (game && game.status === 'playing') {
          // Notify opponent
          const opponentSocketId = game.player1.socketId === socket.id
            ? game.player2.socketId
            : game.player1.socketId;

          io.to(opponentSocketId).emit('game:opponent-disconnected', {
            message: 'Your opponent has disconnected. You win!'
          });

          // Mark game as abandoned
          game.status = 'abandoned';
        }
      }

      // Cleanup
      gameState.playerToGame.delete(socket.id);
      gameState.socketToUser.delete(socket.id);
    });
  });

  console.log('Socket.io initialized');
};

module.exports = { initializeSocket, gameState };
