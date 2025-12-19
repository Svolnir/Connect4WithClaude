import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Home() {
  const { user } = useAuth()

  return (
    <div className="max-w-4xl mx-auto">
      {/* Hero Section */}
      <div className="text-center py-12">
        <h1 className="text-5xl font-bold text-gray-800 mb-4">
          Connect 4 Online
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Challenge players from around the world in real-time matches
        </p>

        {user ? (
          <Link
            to="/lobby"
            className="btn-primary text-lg px-8 py-3 inline-block"
          >
            Play Now
          </Link>
        ) : (
          <div className="space-x-4">
            <Link
              to="/register"
              className="btn-primary text-lg px-8 py-3 inline-block"
            >
              Get Started
            </Link>
            <Link
              to="/login"
              className="btn-secondary text-lg px-8 py-3 inline-block"
            >
              Login
            </Link>
          </div>
        )}
      </div>

      {/* Features */}
      <div className="grid md:grid-cols-3 gap-8 py-12">
        <div className="card text-center">
          <div className="text-4xl mb-4">🎮</div>
          <h3 className="text-xl font-bold mb-2">Real-Time Gameplay</h3>
          <p className="text-gray-600">
            Play against opponents in real-time with instant moves using WebSockets
          </p>
        </div>

        <div className="card text-center">
          <div className="text-4xl mb-4">🏆</div>
          <h3 className="text-xl font-bold mb-2">ELO Rankings</h3>
          <p className="text-gray-600">
            Climb the leaderboard with our competitive ELO rating system
          </p>
        </div>

        <div className="card text-center">
          <div className="text-4xl mb-4">📱</div>
          <h3 className="text-xl font-bold mb-2">Play Anywhere</h3>
          <p className="text-gray-600">
            Responsive design works on desktop, tablet, and mobile devices
          </p>
        </div>
      </div>

      {/* How to Play */}
      <div className="card my-12">
        <h2 className="text-2xl font-bold mb-4 text-center">How to Play</h2>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-bold mb-2">Objective</h4>
            <p className="text-gray-600">
              Be the first to connect four of your pieces in a row - horizontally,
              vertically, or diagonally.
            </p>
          </div>
          <div>
            <h4 className="font-bold mb-2">Gameplay</h4>
            <p className="text-gray-600">
              Players take turns dropping colored discs into a 7-column, 6-row grid.
              Pieces fall to the lowest available position in each column.
            </p>
          </div>
        </div>
      </div>

      {/* Game Board Preview */}
      <div className="flex justify-center py-8">
        <div className="bg-blue-600 p-4 rounded-lg shadow-lg">
          <div className="grid grid-cols-7 gap-2">
            {Array(42).fill(null).map((_, i) => (
              <div
                key={i}
                className="w-8 h-8 md:w-10 md:h-10 bg-blue-700 rounded-full"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
