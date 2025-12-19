import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

export default function Profile() {
  const { id } = useParams()
  const { user: currentUser } = useAuth()
  const [profile, setProfile] = useState(null)
  const [games, setGames] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const userId = id || currentUser?.id

  useEffect(() => {
    if (userId) {
      fetchProfile()
      fetchGames()
    }
  }, [userId])

  const fetchProfile = async () => {
    setLoading(true)
    try {
      const response = await axios.get(`${API_URL}/api/users/${userId}/stats`)
      setProfile(response.data)
      setError('')
    } catch (err) {
      setError('Failed to load profile')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const fetchGames = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/users/${userId}/games?limit=20`)
      setGames(response.data.games)
    } catch (err) {
      console.error('Failed to fetch games:', err)
    }
  }

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
      </div>
    )
  }

  if (error || !profile) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="card text-center">
          <p className="text-red-600">{error || 'Profile not found'}</p>
        </div>
      </div>
    )
  }

  const isOwnProfile = currentUser?.id === parseInt(userId)

  return (
    <div className="max-w-2xl mx-auto">
      {/* Profile Header */}
      <div className="card mb-6">
        <div className="text-center">
          <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl text-white font-bold">
              {profile.username?.charAt(0).toUpperCase()}
            </span>
          </div>
          <h1 className="text-2xl font-bold mb-1">
            {profile.username}
            {isOwnProfile && <span className="text-sm text-gray-500 ml-2">(You)</span>}
          </h1>
          <p className="text-gray-500 text-sm">
            Member since {new Date(profile.memberSince).toLocaleDateString()}
          </p>
        </div>

        {/* Rating Badge */}
        <div className="text-center mt-4">
          <span className="inline-block bg-blue-100 text-blue-800 text-2xl font-bold px-6 py-2 rounded-full">
            {profile.rating} ELO
          </span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="card mb-6">
        <h2 className="text-xl font-bold mb-4">Statistics</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-gray-50 p-4 rounded text-center">
            <div className="text-2xl font-bold text-blue-600">
              {profile.stats.gamesPlayed}
            </div>
            <div className="text-sm text-gray-600">Games Played</div>
          </div>
          <div className="bg-gray-50 p-4 rounded text-center">
            <div className="text-2xl font-bold text-green-600">
              {profile.stats.gamesWon}
            </div>
            <div className="text-sm text-gray-600">Wins</div>
          </div>
          <div className="bg-gray-50 p-4 rounded text-center">
            <div className="text-2xl font-bold text-red-600">
              {profile.stats.gamesLost}
            </div>
            <div className="text-sm text-gray-600">Losses</div>
          </div>
          <div className="bg-gray-50 p-4 rounded text-center">
            <div className="text-2xl font-bold text-gray-600">
              {profile.stats.gamesDrawn}
            </div>
            <div className="text-sm text-gray-600">Draws</div>
          </div>
        </div>

        {/* Win Rate */}
        <div className="mt-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-gray-600">Win Rate</span>
            <span className="font-bold">{profile.stats.winRate}%</span>
          </div>
          <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-green-500 transition-all duration-500"
              style={{ width: `${profile.stats.winRate}%` }}
            />
          </div>
        </div>
      </div>

      {/* Recent Games */}
      <div className="card">
        <h2 className="text-xl font-bold mb-4">Recent Games</h2>
        {games.length === 0 ? (
          <p className="text-gray-500 text-center py-4">No games played yet.</p>
        ) : (
          <div className="space-y-2">
            {games.map((game) => (
              <div
                key={game.id}
                className={`flex items-center justify-between p-3 rounded ${
                  game.isDraw
                    ? 'bg-gray-100'
                    : game.isWin
                      ? 'bg-green-50'
                      : 'bg-red-50'
                }`}
              >
                <div>
                  <span className="font-medium">vs {game.opponent}</span>
                  <span className="text-sm text-gray-500 ml-2">
                    {new Date(game.endedAt).toLocaleDateString()}
                  </span>
                </div>
                <div>
                  {game.isDraw ? (
                    <span className="bg-gray-200 text-gray-700 px-3 py-1 rounded text-sm">
                      Draw
                    </span>
                  ) : game.isWin ? (
                    <span className="bg-green-200 text-green-800 px-3 py-1 rounded text-sm">
                      Win
                    </span>
                  ) : (
                    <span className="bg-red-200 text-red-800 px-3 py-1 rounded text-sm">
                      Loss
                    </span>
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
