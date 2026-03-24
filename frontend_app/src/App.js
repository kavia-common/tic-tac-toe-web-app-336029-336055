import React, { useMemo, useState } from "react";
import "./App.css";

const BOARD_SIZE = 9;
const WIN_LINES = [
  // Rows
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  // Cols
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  // Diagonals
  [0, 4, 8],
  [2, 4, 6],
];

/**
 * Compute winner and the line that won, if any.
 * @param {Array<"X"|"O"|null>} squares
 * @returns {{ winner: ("X"|"O"|null), line: number[]|null }}
 */
function calculateWinner(squares) {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    const v = squares[a];
    if (v && v === squares[b] && v === squares[c]) {
      return { winner: v, line };
    }
  }
  return { winner: null, line: null };
}

/**
 * Check if the board is full.
 * @param {Array<"X"|"O"|null>} squares
 * @returns {boolean}
 */
function isDraw(squares) {
  return squares.every((v) => v !== null);
}

// PUBLIC_INTERFACE
function App() {
  /** squares: 9 cells, each is "X", "O", or null. */
  const [squares, setSquares] = useState(Array(BOARD_SIZE).fill(null));
  const [xIsNext, setXIsNext] = useState(true);

  const outcome = useMemo(() => calculateWinner(squares), [squares]);
  const winner = outcome.winner;
  const winningLine = outcome.line;
  const draw = !winner && isDraw(squares);
  const gameOver = Boolean(winner || draw);

  const statusText = winner
    ? `Winner: ${winner}`
    : draw
      ? "Draw!"
      : `Next player: ${xIsNext ? "X" : "O"}`;

  // PUBLIC_INTERFACE
  function handleSquareClick(index) {
    /** Prevent moves after game end or on occupied squares. */
    if (gameOver || squares[index] !== null) return;

    const next = squares.slice();
    next[index] = xIsNext ? "X" : "O";
    setSquares(next);
    setXIsNext((v) => !v);
  }

  // PUBLIC_INTERFACE
  function handleRestart() {
    setSquares(Array(BOARD_SIZE).fill(null));
    setXIsNext(true);
  }

  return (
    <div className="App">
      <main className="ttt-shell">
        <section className="ttt-card" aria-label="Tic-tac-toe game">
          <h1 className="ttt-title">Tic-Tac-Toe</h1>

          <div className="ttt-status" role="status" aria-live="polite">
            {statusText}
          </div>

          <div className="ttt-board" role="grid" aria-label="Tic-tac-toe board">
            {squares.map((value, idx) => {
              const isWinningCell = winningLine?.includes(idx) ?? false;
              const player = value ?? "";
              const ariaLabel = value
                ? `Square ${idx + 1}: ${value}`
                : `Square ${idx + 1}: empty`;

              return (
                <button
                  key={idx}
                  type="button"
                  className={`ttt-square ${isWinningCell ? "is-winning" : ""}`}
                  onClick={() => handleSquareClick(idx)}
                  disabled={gameOver || value !== null}
                  aria-label={ariaLabel}
                  role="gridcell"
                >
                  {player}
                </button>
              );
            })}
          </div>

          <div className="ttt-actions">
            <button
              type="button"
              className="ttt-restart"
              onClick={handleRestart}
              aria-label="Restart game"
            >
              Restart
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
