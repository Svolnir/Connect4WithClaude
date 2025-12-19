import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSocket } from '../context/SocketContext'
import { useAuth } from '../context/AuthContext'

export default function Lobby() {
  const { socket, connected } = useSocket()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [status, setStatus] = useState('idle') // idle, waiting, matched
  const [lobbyStats, setLobbyStats] = useState({ playersWaiting: 0, activeGames: 0 })
  const [error, setError] = useState('')

  useEffect(() => {
    if (!socket) return

    // Listen for lobby events
    socket.on('lobby:waiting', (data) => {
      setStatus('waiting')
      setError('')
    })

    socket.on('lobby:left', () => {
      setStatus('idle')
    })

    socket.on('lobby:error', (data) => {
      setError(data.message)
    })

    socket.on('lobby:status-update', (data) => {
      setLobbyStats({
        playersWaiting: data.playersWaiting,
        activeGames: data.activeGames
      })
      if (data.inGame) {
        navigate('/game')
      }
    })

    socket.on('game:start', (data) => {
      setStatus('matched')
      // Small delay for user feedback
      setTimeout(() => {
        navigate('/game')
      }, 500)
    })

    // Get initial lobby status
    socket.emit('lobby:status')

    // Poll for status updates
    const interval = setInterval(() => {
      socket.emit('lobby:status')
    }, 5000)

    return () => {
      socket.off('lobby:waiting')
      socket.off('lobby:left')
      socket.off('lobby:error')
      socket.off('lobby:status-update')
      socket.off('game:start')
      clearInterval(interval)
    }
  }, [socket, navigate])

  const handleFindGame = () => {
    if (socket && connected) {
      socket.emit('lobby:join')
    }
  }

  const handleCancelSearch = () => {
    if (socket && connected) {
      socket.emit('lobby:leave')
    }
  }

  if (!connected) {
    return (
      <div className="max-w-lg mx-auto text-center">
        <div className="card">
          <h2 className="text-2xl font-bold mb-4">Connecting...</h2>
          <p className="text-gray-600">Establishing connection to game server...</p>
          <div className="mt-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-lg mx-auto">
      <div className="card text-center">
        <h2 className="text-3xl font-bold mb-2">Game Lobby</h2>
        <p className="text-gray-600 mb-6">Welcome, {user?.username}!</p>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-gray-100 p-4 rounded">
            <div className="text-2xl font-bold text-blue-600">
              {lobbyStats.playersWaiting}
            </div>
            <div className="text-sm text-gray-600">Players Waiting</div>
          </div>
          <div className="bg-gray-100 p-4 rounded">
            <div className="text-2xl font-bold text-green-600">
              {lobbyStats.activeGames}
            </div>
            <div className="text-sm text-gray-600">Active Games</div>
          </div>
        </div>

        {/* Status Display */}
        {status === 'idle' && (
          <button
            onClick={handleFindGame}
            className="btn-primary text-lg px-8 py-3 w-full"
          >
            Find Game
          </button>
        )}

        {status === 'waiting' && (
          <div>
            <div className="mb-4">
              <div className="animate-pulse text-xl font-bold text-blue-600 mb-2">
                Searching for opponent...
              </div>
              <div className="flex justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              </div>
            </div>
            <button
              onClick={handleCancelSearch}
              className="btn-secondary px-8 py-2"
            >
              Cancel
            </button>
          </div>
        )}

        {status === 'matched' && (
          <div className="text-xl font-bold text-green-600 animate-pulse">
            Opponent found! Starting game...
          </div>
        )}

        {/* Your Stats */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <h3 className="text-lg font-bold mb-4">Your Stats</h3>
          <div className="grid grid-cols-4 gap-2 text-center">
            <div>
              <div className="text-xl font-bold">{user?.rating || 1000}</div>
              <div className="text-xs text-gray-600">Rating</div>
            </div>
            <div>
              <div className="text-xl font-bold text-green-600">{user?.gamesWon || 0}</div>
              <div className="text-xs text-gray-600">Wins</div>
            </div>
            <div>
              <div className="text-xl font-bold text-red-600">{user?.gamesLost || 0}</div>
              <div className="text-xs text-gray-600">Losses</div>
            </div>
            <div>
              <div className="text-xl font-bold text-gray-600">{user?.gamesDrawn || 0}</div>
              <div className="text-xs text-gray-600">Draws</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
