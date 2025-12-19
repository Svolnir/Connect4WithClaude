const {
  isValidMove,
  dropPiece,
  checkWinAt,
  isBoardFull,
  calculateEloChange
} = require('../utils/gameLogic');
const Game = require('../models/Game');
const User = require('../models/User');

const setupGameHandlers = (io, socket, gameState) => {
  // Make a move
  socket.on('game:move', async ({ column }) => {
    const gameId = gameState.playerToGame.get(socket.id);
    if (!gameId) {
      socket.emit('game:error', { message: 'Not in a game' });
      return;
    }

    const game = gameState.activeGames.get(gameId);
    if (!game || game.status !== 'playing') {
      socket.emit('game:error', { message: 'Game not active' });
      return;
    }

    // Determine player number
    const playerNum = game.player1.socketId === socket.id ? 1 : 2;

    // Check if it's player's turn
    if (game.currentTurn !== playerNum) {
      socket.emit('game:error', { message: 'Not your turn' });
      return;
    }

    // Validate move
    if (!isValidMove(game.board, column)) {
      socket.emit('game:error', { message: 'Invalid move' });
      return;
    }

    // Make the move
    const row = dropPiece(game.board, column, playerNum);
    game.moves++;

    // Record move in database
    if (game.dbGameId) {
      Game.recordMove(game.dbGameId, socket.user.id, column, game.moves).catch(console.error);
    }

    // Check for win
    if (checkWinAt(game.board, row, column, playerNum)) {
      game.status = 'finished';

      const winner = playerNum === 1 ? game.player1 : game.player2;
      const loser = playerNum === 1 ? game.player2 : game.player1;

      // Calculate ELO changes
      const { winnerChange, loserChange } = calculateEloChange(
        winner.rating,
        loser.rating
      );

      // Update database
      if (game.dbGameId) {
        await Game.updateBoardState(game.dbGameId, game.board, game.moves);
        await Game.endGame(game.dbGameId, winner.id);
        await User.updateStats(winner.id, true);
        await User.updateStats(loser.id, false);
        await User.updateRating(winner.id, winner.rating + winnerChange);
        await User.updateRating(loser.id, loser.rating + loserChange);
      }

      // Notify players
      io.to(gameId).emit('game:end', {
        winner: playerNum,
        winnerUsername: winner.username,
        board: game.board,
        lastMove: { row, column, player: playerNum },
        ratingChanges: {
          [winner.username]: winnerChange,
          [loser.username]: loserChange
        }
      });

      // Cleanup
      cleanupGame(gameState, gameId);
      return;
    }

    // Check for draw
    if (isBoardFull(game.board)) {
      game.status = 'finished';

      // Calculate ELO changes for draw
      const { winnerChange, loserChange } = calculateEloChange(
        game.player1.rating,
        game.player2.rating,
        true
      );

      // Update database
      if (game.dbGameId) {
        await Game.updateBoardState(game.dbGameId, game.board, game.moves);
        await Game.endGame(game.dbGameId, null, true);
        await User.updateStats(game.player1.id, false, true);
        await User.updateStats(game.player2.id, false, true);
        await User.updateRating(game.player1.id, game.player1.rating + winnerChange);
        await User.updateRating(game.player2.id, game.player2.rating + loserChange);
      }

      io.to(gameId).emit('game:end', {
        winner: null,
        draw: true,
        board: game.board,
        lastMove: { row, column, player: playerNum },
        ratingChanges: {
          [game.player1.username]: winnerChange,
          [game.player2.username]: loserChange
        }
      });

      // Cleanup
      cleanupGame(gameState, gameId);
      return;
    }

    // Switch turns
    game.currentTurn = playerNum === 1 ? 2 : 1;

    // Update database
    if (game.dbGameId) {
      Game.updateBoardState(game.dbGameId, game.board, game.moves).catch(console.error);
    }

    // Broadcast updated state
    io.to(gameId).emit('game:state', {
      board: game.board,
      currentTurn: game.currentTurn,
      lastMove: { row, column, player: playerNum },
      moves: game.moves
    });
  });

  // Resign from game
  socket.on('game:resign', async () => {
    const gameId = gameState.playerToGame.get(socket.id);
    if (!gameId) {
      socket.emit('game:error', { message: 'Not in a game' });
      return;
    }

    const game = gameState.activeGames.get(gameId);
    if (!game || game.status !== 'playing') {
      return;
    }

    const playerNum = game.player1.socketId === socket.id ? 1 : 2;
    const winner = playerNum === 1 ? game.player2 : game.player1;
    const loser = playerNum === 1 ? game.player1 : game.player2;

    game.status = 'resigned';

    // Calculate ELO changes
    const { winnerChange, loserChange } = calculateEloChange(
      winner.rating,
      loser.rating
    );

    // Update database
    if (game.dbGameId) {
      await Game.endGame(game.dbGameId, winner.id);
      await User.updateStats(winner.id, true);
      await User.updateStats(loser.id, false);
      await User.updateRating(winner.id, winner.rating + winnerChange);
      await User.updateRating(loser.id, loser.rating + loserChange);
    }

    io.to(gameId).emit('game:end', {
      winner: playerNum === 1 ? 2 : 1,
      winnerUsername: winner.username,
      resigned: true,
      resignedBy: loser.username,
      ratingChanges: {
        [winner.username]: winnerChange,
        [loser.username]: loserChange
      }
    });

    cleanupGame(gameState, gameId);
  });

  // Get current game state
  socket.on('game:get-state', () => {
    const gameId = gameState.playerToGame.get(socket.id);
    if (!gameId) {
      socket.emit('game:error', { message: 'Not in a game' });
      return;
    }

    const game = gameState.activeGames.get(gameId);
    if (!game) {
      socket.emit('game:error', { message: 'Game not found' });
      return;
    }

    const playerNum = game.player1.socketId === socket.id ? 1 : 2;

    socket.emit('game:state', {
      gameId,
      board: game.board,
      currentTurn: game.currentTurn,
      yourPlayer: playerNum,
      player1: {
        id: game.player1.id,
        username: game.player1.username
      },
      player2: {
        id: game.player2.id,
        username: game.player2.username
      },
      moves: game.moves,
      status: game.status
    });
  });
};

// Cleanup game from state
const cleanupGame = (gameState, gameId) => {
  const game = gameState.activeGames.get(gameId);
  if (game) {
    gameState.playerToGame.delete(game.player1.socketId);
    gameState.playerToGame.delete(game.player2.socketId);
    gameState.activeGames.delete(gameId);
  }
};

module.exports = { setupGameHandlers };
