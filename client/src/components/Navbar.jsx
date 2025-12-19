import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useSocket } from '../context/SocketContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const { connected } = useSocket()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <nav className="bg-blue-600 text-white shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="text-2xl font-bold">
            Connect 4
          </Link>

          <div className="hidden md:flex items-center space-x-4">
            <Link to="/leaderboard" className="hover:text-blue-200 transition-colors">
              Leaderboard
            </Link>

            {user ? (
              <>
                <Link to="/lobby" className="hover:text-blue-200 transition-colors">
                  Play
                </Link>
                <Link to="/profile" className="hover:text-blue-200 transition-colors">
                  Profile
                </Link>
                <div className="flex items-center space-x-2">
                  <span className="text-sm">
                    {user.username}
                    {connected && (
                      <span className="ml-2 inline-block w-2 h-2 bg-green-400 rounded-full" title="Connected"></span>
                    )}
                  </span>
                  <span className="text-xs bg-blue-500 px-2 py-1 rounded">
                    {user.rating} ELO
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  className="bg-blue-700 hover:bg-blue-800 px-4 py-2 rounded transition-colors"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="hover:text-blue-200 transition-colors">
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-white text-blue-600 px-4 py-2 rounded hover:bg-blue-100 transition-colors"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <MobileMenu user={user} connected={connected} onLogout={handleLogout} />
          </div>
        </div>
      </div>
    </nav>
  )
}

function MobileMenu({ user, connected, onLogout }) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 rounded hover:bg-blue-700"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2 z-50">
          <Link
            to="/leaderboard"
            className="block px-4 py-2 text-gray-800 hover:bg-gray-100"
            onClick={() => setIsOpen(false)}
          >
            Leaderboard
          </Link>

          {user ? (
            <>
              <Link
                to="/lobby"
                className="block px-4 py-2 text-gray-800 hover:bg-gray-100"
                onClick={() => setIsOpen(false)}
              >
                Play
              </Link>
              <Link
                to="/profile"
                className="block px-4 py-2 text-gray-800 hover:bg-gray-100"
                onClick={() => setIsOpen(false)}
              >
                Profile ({user.username})
              </Link>
              <button
                onClick={() => {
                  setIsOpen(false)
                  onLogout()
                }}
                className="block w-full text-left px-4 py-2 text-red-600 hover:bg-gray-100"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="block px-4 py-2 text-gray-800 hover:bg-gray-100"
                onClick={() => setIsOpen(false)}
              >
                Login
              </Link>
              <Link
                to="/register"
                className="block px-4 py-2 text-gray-800 hover:bg-gray-100"
                onClick={() => setIsOpen(false)}
              >
                Sign Up
              </Link>
            </>
          )}
        </div>
      )}
    </div>
  )
}
