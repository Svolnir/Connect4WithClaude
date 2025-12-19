const ROWS = 6;
const COLS = 7;
const WIN_LENGTH = 4;

// Create empty board
const createEmptyBoard = () => {
  return Array(ROWS).fill(null).map(() => Array(COLS).fill(null));
};

// Check if a column has space for a piece
const isValidMove = (board, col) => {
  if (col < 0 || col >= COLS) return false;
  return board[0][col] === null;
};

// Drop a piece in a column, returns the row it landed on
const dropPiece = (board, col, player) => {
  for (let row = ROWS - 1; row >= 0; row--) {
    if (board[row][col] === null) {
      board[row][col] = player;
      return row;
    }
  }
  return -1; // Column full
};

// Check for win at a specific position
const checkWinAt = (board, row, col, player) => {
  // Directions: horizontal, vertical, diagonal-right, diagonal-left
  const directions = [
    [0, 1],   // horizontal
    [1, 0],   // vertical
    [1, 1],   // diagonal down-right
    [1, -1]   // diagonal down-left
  ];

  for (const [dr, dc] of directions) {
    let count = 1;

    // Check in positive direction
    for (let i = 1; i < WIN_LENGTH; i++) {
      const r = row + dr * i;
      const c = col + dc * i;
      if (r >= 0 && r < ROWS && c >= 0 && c < COLS && board[r][c] === player) {
        count++;
      } else {
        break;
      }
    }

    // Check in negative direction
    for (let i = 1; i < WIN_LENGTH; i++) {
      const r = row - dr * i;
      const c = col - dc * i;
      if (r >= 0 && r < ROWS && c >= 0 && c < COLS && board[r][c] === player) {
        count++;
      } else {
        break;
      }
    }

    if (count >= WIN_LENGTH) {
      return true;
    }
  }

  return false;
};

// Check if the board is full (draw)
const isBoardFull = (board) => {
  return board[0].every(cell => cell !== null);
};

// Get all valid moves
const getValidMoves = (board) => {
  const moves = [];
  for (let col = 0; col < COLS; col++) {
    if (isValidMove(board, col)) {
      moves.push(col);
    }
  }
  return moves;
};

// Calculate ELO rating change
const calculateEloChange = (winnerRating, loserRating, isDraw = false) => {
  const K = 32; // K-factor
  const expectedWinner = 1 / (1 + Math.pow(10, (loserRating - winnerRating) / 400));
  const expectedLoser = 1 - expectedWinner;

  if (isDraw) {
    const winnerChange = Math.round(K * (0.5 - expectedWinner));
    const loserChange = Math.round(K * (0.5 - expectedLoser));
    return { winnerChange, loserChange };
  }

  const winnerChange = Math.round(K * (1 - expectedWinner));
  const loserChange = Math.round(K * (0 - expectedLoser));

  return { winnerChange, loserChange };
};

// Serialize board for storage
const serializeBoard = (board) => JSON.stringify(board);

// Deserialize board from storage
const deserializeBoard = (boardStr) => JSON.parse(boardStr);

module.exports = {
  ROWS,
  COLS,
  WIN_LENGTH,
  createEmptyBoard,
  isValidMove,
  dropPiece,
  checkWinAt,
  isBoardFull,
  getValidMoves,
  calculateEloChange,
  serializeBoard,
  deserializeBoard
};
