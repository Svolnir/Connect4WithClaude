import { useState } from 'react'

export default function Board({ board, currentTurn, yourPlayer, onMove, disabled }) {
  const [hoverCol, setHoverCol] = useState(null)

  const isYourTurn = currentTurn === yourPlayer
  const canPlay = isYourTurn && !disabled

  const handleColumnClick = (col) => {
    if (!canPlay) return
    if (board[0][col] !== null) return // Column full
    onMove(col)
  }

  const getPreviewRow = (col) => {
    for (let row = 5; row >= 0; row--) {
      if (board[row][col] === null) {
        return row
      }
    }
    return -1
  }

  return (
    <div className="inline-block">
      {/* Column hover indicators */}
      <div className="grid grid-cols-7 gap-1 md:gap-2 mb-2">
        {Array(7).fill(null).map((_, col) => (
          <div
            key={col}
            className={`h-2 rounded transition-colors ${
              hoverCol === col && canPlay && board[0][col] === null
                ? yourPlayer === 1 ? 'bg-red-400' : 'bg-yellow-400'
                : 'bg-transparent'
            }`}
          />
        ))}
      </div>

      {/* Game Board */}
      <div className="bg-blue-600 p-2 md:p-4 rounded-lg shadow-xl">
        <div className="grid grid-cols-7 gap-1 md:gap-2">
          {board.map((row, rowIndex) =>
            row.map((cell, colIndex) => {
              const showPreview = hoverCol === colIndex &&
                                  canPlay &&
                                  getPreviewRow(colIndex) === rowIndex

              return (
                <button
                  key={`${rowIndex}-${colIndex}`}
                  onClick={() => handleColumnClick(colIndex)}
                  onMouseEnter={() => setHoverCol(colIndex)}
                  onMouseLeave={() => setHoverCol(null)}
                  disabled={!canPlay || board[0][colIndex] !== null}
                  className={`
                    w-10 h-10 md:w-12 md:h-12 lg:w-14 lg:h-14
                    rounded-full
                    transition-all duration-150
                    ${cell === null
                      ? showPreview
                        ? yourPlayer === 1
                          ? 'bg-red-300'
                          : 'bg-yellow-200'
                        : 'bg-blue-800'
                      : cell === 1
                        ? 'bg-red-500 shadow-inner'
                        : 'bg-yellow-400 shadow-inner'
                    }
                    ${canPlay && board[0][colIndex] === null ? 'cursor-pointer hover:opacity-80' : 'cursor-default'}
                    focus:outline-none
                  `}
                  aria-label={`Column ${colIndex + 1}, Row ${rowIndex + 1}`}
                />
              )
            })
          )}
        </div>
      </div>

      {/* Turn Indicator */}
      <div className="mt-4 text-center">
        <div className={`
          inline-flex items-center px-4 py-2 rounded-full font-bold
          ${isYourTurn
            ? 'bg-green-100 text-green-800'
            : 'bg-gray-100 text-gray-600'
          }
        `}>
          <span
            className={`
              w-4 h-4 rounded-full mr-2
              ${yourPlayer === 1 ? 'bg-red-500' : 'bg-yellow-400'}
            `}
          />
          {isYourTurn ? "Your turn!" : "Opponent's turn..."}
        </div>
      </div>
    </div>
  )
}
