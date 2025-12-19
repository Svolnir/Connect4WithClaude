import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSocket } from '../context/SocketContext'
import { useAuth } from '../context/AuthContext'
import Board from '../components/Board'

const createEmptyBoard = () => Array(6).fill(null).map(() => Array(7).fill(null))

export default function Game() {
  const { socket, connected } = useSocket()
  const { user, updateUser } = useAuth()
  const navigate = useNavigate()

  const [gameState, setGameState] = useState({
    board: createEmptyBoard(),
    currentTurn: 1,
    yourPlayer: null,
    player1: null,
    player2: null,
    moves: 0,
    status: 'loading'
  })

  const [gameResult, setGameResult] = useState(null)
  const [showResignConfirm, setShowResignConfirm] = useState(false)

  useEffect(() => {
    if (!socket || !connected) {
      navigate('/lobby')
      return
    }

    // Request current game state
    socket.emit('game:get-state')

    // Listen for game events
    socket.on('game:state', (data) => {
      setGameState(prev => ({
        ...prev,
        ...data,
        status: 'playing'
      }))
    })

    socket.on('game:start', (data) => {
      setGameState({
        board: data.board,
        currentTurn: data.currentTurn,
        yourPlayer: data.yourPlayer,
        player1: data.player1,
        player2: data.player2,
        moves: 0,
        status: 'playing'
      })
      setGameResult(null)
    })

    socket.on('game:end', (data) => {
      setGameState(prev => ({
        ...prev,
        board: data.board || prev.board,
        status: 'finished'
      }))

      const isWinner = data.winner === gameState.yourPlayer
      const ratingChange = data.ratingChanges?.[user.username] || 0

      setGameResult({
        winner: data.winner,
        winnerUsername: data.winnerUsername,
        isDraw: data.draw,
        isWinner: !data.draw && isWinner,
        resigned: data.resigned,
        resignedBy: data.resignedBy,
        ratingChange
      })

      // Update user rating
      if (ratingChange) {
        updateUser({ rating: user.rating + ratingChange })
      }
    })

    socket.on('game:opponent-disconnected', (data) => {
      setGameResult({
        opponentDisconnected: true,
        isWinner: true,
        message: data.message
      })
      setGameState(prev => ({ ...prev, status: 'finished' }))
    })

    socket.on('game:error', (data) => {
      console.error('Game error:', data.message)
      if (data.message === 'Not in a game') {
        navigate('/lobby')
      }
    })

    return () => {
      socket.off('game:state')
      socket.off('game:start')
      socket.off('game:end')
      socket.off('game:opponent-disconnected')
      socket.off('game:error')
    }
  }, [socket, connected, navigate, user, updateUser])

  const handleMove = (column) => {
    if (socket && gameState.status === 'playing') {
      socket.emit('game:move', { column })
    }
  }

  const handleResign = () => {
    if (socket) {
      socket.emit('game:resign')
      setShowResignConfirm(false)
    }
  }

  const handlePlayAgain = () => {
    setGameResult(null)
    navigate('/lobby')
  }

  if (gameState.status === 'loading') {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading game...</p>
      </div>
    )
  }

  const opponent = gameState.yourPlayer === 1 ? gameState.player2 : gameState.player1

  return (
    <div className="max-w-2xl mx-auto">
      {/* Player Info */}
      <div className="flex justify-between items-center mb-6">
        <div className={`flex items-center space-x-2 p-2 rounded ${
          gameState.currentTurn === 1 ? 'bg-red-100' : ''
        }`}>
          <span className="w-4 h-4 bg-red-500 rounded-full"></span>
          <span className="font-bold">
            {gameState.player1?.username}
            {gameState.yourPlayer === 1 && ' (You)'}
          </span>
        </div>

        <div className="text-gray-500 font-bold">VS</div>

        <div className={`flex items-center space-x-2 p-2 rounded ${
          gameState.currentTurn === 2 ? 'bg-yellow-100' : ''
        }`}>
          <span className="w-4 h-4 bg-yellow-400 rounded-full"></span>
          <span className="font-bold">
            {gameState.player2?.username}
            {gameState.yourPlayer === 2 && ' (You)'}
          </span>
        </div>
      </div>

      {/* Game Board */}
      <div className="flex justify-center mb-6">
        <Board
          board={gameState.board}
          currentTurn={gameState.currentTurn}
          yourPlayer={gameState.yourPlayer}
          onMove={handleMove}
          disabled={gameState.status !== 'playing'}
        />
      </div>

      {/* Game Controls */}
      {gameState.status === 'playing' && (
        <div className="text-center">
          <button
            onClick={() => setShowResignConfirm(true)}
            className="btn-secondary text-sm"
          >
            Resign
          </button>
        </div>
      )}

      {/* Resign Confirmation Modal */}
      {showResignConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-xl max-w-sm mx-4">
            <h3 className="text-xl font-bold mb-4">Resign Game?</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to resign? This will count as a loss.
            </p>
            <div className="flex space-x-4">
              <button
                onClick={() => setShowResignConfirm(false)}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
              <button
                onClick={handleResign}
                className="btn-danger flex-1"
              >
                Resign
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Game Result Modal */}
      {gameResult && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-lg shadow-xl max-w-sm mx-4 text-center">
            {gameResult.opponentDisconnected ? (
              <>
                <h2 className="text-2xl font-bold text-yellow-600 mb-4">
                  Opponent Disconnected
                </h2>
                <p className="text-gray-600 mb-4">{gameResult.message}</p>
              </>
            ) : gameResult.isDraw ? (
              <>
                <h2 className="text-2xl font-bold text-gray-600 mb-4">
                  It's a Draw!
                </h2>
                <p className="text-gray-600 mb-4">The board is full. No winner.</p>
              </>
            ) : gameResult.isWinner ? (
              <>
                <h2 className="text-3xl font-bold text-green-600 mb-4">
                  You Win!
                </h2>
                {gameResult.resigned && (
                  <p className="text-gray-600 mb-2">
                    {gameResult.resignedBy} resigned
                  </p>
                )}
              </>
            ) : (
              <>
                <h2 className="text-2xl font-bold text-red-600 mb-4">
                  You Lose
                </h2>
                {gameResult.resigned ? (
                  <p className="text-gray-600 mb-2">You resigned</p>
                ) : (
                  <p className="text-gray-600 mb-2">
                    {gameResult.winnerUsername} wins!
                  </p>
                )}
              </>
            )}

            {gameResult.ratingChange !== undefined && (
              <p className={`text-lg font-bold mb-4 ${
                gameResult.ratingChange >= 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                Rating: {gameResult.ratingChange >= 0 ? '+' : ''}{gameResult.ratingChange}
              </p>
            )}

            <button
              onClick={handlePlayAgain}
              className="btn-primary px-8 py-3"
            >
              Play Again
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
