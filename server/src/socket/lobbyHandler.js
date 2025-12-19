const crypto = require('crypto');
const uuidv4 = () => crypto.randomUUID();
const { createEmptyBoard } = require('../utils/gameLogic');
const Game = require('../models/Game');

const setupLobbyHandlers = (io, socket, gameState) => {
  // Join matchmaking queue
  socket.on('lobby:join', () => {
    console.log(`${socket.user.username} joined the lobby`);

    // Check if player already in queue or game
    if (gameState.playerToGame.has(socket.id)) {
      socket.emit('lobby:error', { message: 'Already in a game' });
      return;
    }

    if (gameState.waitingPlayers.has(socket.id)) {
      socket.emit('lobby:error', { message: 'Already in queue' });
      return;
    }

    // Try to find an opponent
    if (gameState.waitingPlayers.size > 0) {
      // Get first waiting player
      const [opponentSocketId, opponent] = gameState.waitingPlayers.entries().next().value;
      gameState.waitingPlayers.delete(opponentSocketId);

      // Create new game
      const gameId = uuidv4();
      const game = {
        id: gameId,
        player1: {
          id: opponent.id,
          username: opponent.username,
          socketId: opponentSocketId,
          rating: opponent.rating
        },
        player2: {
          id: socket.user.id,
          username: socket.user.username,
          socketId: socket.id,
          rating: socket.user.rating
        },
        board: createEmptyBoard(),
        currentTurn: 1, // Player 1 starts
        moves: 0,
        status: 'playing',
        dbGameId: null
      };

      // Save game to database
      Game.create(opponent.id, socket.user.id).then(dbGame => {
        game.dbGameId = dbGame.id;
      }).catch(console.error);

      // Store game state
      gameState.activeGames.set(gameId, game);
      gameState.playerToGame.set(opponentSocketId, gameId);
      gameState.playerToGame.set(socket.id, gameId);

      // Join socket room
      socket.join(gameId);
      io.sockets.sockets.get(opponentSocketId)?.join(gameId);

      // Notify both players
      const gameStartData = {
        gameId,
        player1: {
          id: game.player1.id,
          username: game.player1.username,
          rating: game.player1.rating
        },
        player2: {
          id: game.player2.id,
          username: game.player2.username,
          rating: game.player2.rating
        },
        board: game.board,
        currentTurn: 1
      };

      io.to(opponentSocketId).emit('game:start', {
        ...gameStartData,
        yourPlayer: 1
      });

      socket.emit('game:start', {
        ...gameStartData,
        yourPlayer: 2
      });

      console.log(`Game started: ${game.player1.username} vs ${game.player2.username}`);
    } else {
      // Add to waiting queue
      gameState.waitingPlayers.set(socket.id, socket.user);
      socket.emit('lobby:waiting', {
        message: 'Waiting for opponent...',
        position: 1
      });
      console.log(`${socket.user.username} is waiting for opponent`);
    }
  });

  // Leave matchmaking queue
  socket.on('lobby:leave', () => {
    if (gameState.waitingPlayers.has(socket.id)) {
      gameState.waitingPlayers.delete(socket.id);
      socket.emit('lobby:left', { message: 'Left the queue' });
      console.log(`${socket.user.username} left the lobby`);
    }
  });

  // Get lobby status
  socket.on('lobby:status', () => {
    socket.emit('lobby:status-update', {
      playersWaiting: gameState.waitingPlayers.size,
      activeGames: gameState.activeGames.size,
      inQueue: gameState.waitingPlayers.has(socket.id),
      inGame: gameState.playerToGame.has(socket.id)
    });
  });
};

module.exports = { setupLobbyHandlers };
