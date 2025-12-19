import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

export default function Leaderboard() {
  const [activeTab, setActiveTab] = useState('rating')
  const [leaderboard, setLeaderboard] = useState([])
  const [recentGames, setRecentGames] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchLeaderboard()
    fetchRecentGames()
  }, [activeTab])

  const fetchLeaderboard = async () => {
    setLoading(true)
    try {
      const endpoint = activeTab === 'rating'
        ? `${API_URL}/api/leaderboard/rating`
        : `${API_URL}/api/leaderboard/top`

      const response = await axios.get(endpoint)
      setLeaderboard(response.data.leaderboard)
      setError('')
    } catch (err) {
      setError('Failed to load leaderboard')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const fetchRecentGames = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/leaderboard/recent-games`)
      setRecentGames(response.data.games)
    } catch (err) {
      console.error('Failed to fetch recent games:', err)
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-center mb-8">Leaderboard</h1>

      {/* Tabs */}
      <div className="flex justify-center mb-6">
        <div className="bg-gray-200 rounded-lg p-1 inline-flex">
          <button
            onClick={() => setActiveTab('rating')}
            className={`px-6 py-2 rounded-md transition-colors ${
              activeTab === 'rating'
                ? 'bg-white shadow text-blue-600'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            By Rating
          </button>
          <button
            onClick={() => setActiveTab('wins')}
            className={`px-6 py-2 rounded-md transition-colors ${
              activeTab === 'wins'
                ? 'bg-white shadow text-blue-600'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            By Wins
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {/* Leaderboard Table */}
      <div className="card mb-8 overflow-x-auto">
        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          </div>
        ) : leaderboard.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No players yet. Be the first to play!
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="py-3 px-4 text-left">Rank</th>
                <th className="py-3 px-4 text-left">Player</th>
                <th className="py-3 px-4 text-center">Rating</th>
                <th className="py-3 px-4 text-center">W/L/D</th>
                <th className="py-3 px-4 text-center">Win Rate</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.map((player, index) => (
                <tr
                  key={player.id}
                  className={`border-b border-gray-100 hover:bg-gray-50 ${
                    index < 3 ? 'font-semibold' : ''
                  }`}
                >
                  <td className="py-3 px-4">
                    {index === 0 && <span className="text-2xl">🥇</span>}
                    {index === 1 && <span className="text-2xl">🥈</span>}
                    {index === 2 && <span className="text-2xl">🥉</span>}
                    {index > 2 && <span className="text-gray-600">#{player.rank}</span>}
                  </td>
                  <td className="py-3 px-4">
                    <Link
                      to={`/profile/${player.id}`}
                      className="text-blue-600 hover:underline"
                    >
                      {player.username}
                    </Link>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded">
                      {player.rating}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="text-green-600">{player.gamesWon}</span>
                    <span className="text-gray-400">/</span>
                    <span className="text-red-600">{player.gamesLost}</span>
                    <span className="text-gray-400">/</span>
                    <span className="text-gray-600">{player.gamesDrawn}</span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    {player.winRate}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Recent Games */}
      <div className="card">
        <h2 className="text-xl font-bold mb-4">Recent Games</h2>
        {recentGames.length === 0 ? (
          <div className="text-center py-4 text-gray-500">
            No games played yet.
          </div>
        ) : (
          <div className="space-y-2">
            {recentGames.map((game) => (
              <div
                key={game.id}
                className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded"
              >
                <div className="flex items-center space-x-2">
                  <span className="font-medium">{game.player1}</span>
                  <span className="text-gray-400">vs</span>
                  <span className="font-medium">{game.player2}</span>
                </div>
                <div className="text-sm">
                  {game.status === 'draw' ? (
                    <span className="text-gray-600">Draw</span>
                  ) : (
                    <span className="text-green-600">{game.winner} wins</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
