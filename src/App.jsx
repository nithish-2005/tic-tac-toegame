
import React, { useState, useEffect, useCallback } from 'react';
import Board from './components/Board';
import { calculateWinner, isBoardFull, getBestMove } from './utils/gameLogic';
import { soundManager } from './utils/soundManager';
import confetti from 'canvas-confetti';
import './App.css';
import { FaUser, FaRobot, FaVolumeUp, FaVolumeMute, FaTrophy, FaCrown, FaGamepad } from 'react-icons/fa';

// Load high scores from localStorage
const loadHighScores = () => {
  try {
    const stored = localStorage.getItem('neo-tac-toe-highscores');
    return stored ? JSON.parse(stored) : { pvp: { p1: 0, p2: 0 }, pvc: { player: 0, bot: 0 } };
  } catch {
    return { pvp: { p1: 0, p2: 0 }, pvc: { player: 0, bot: 0 } };
  }
};

// Save high scores to localStorage
const saveHighScores = (scores) => {
  localStorage.setItem('neo-tac-toe-highscores', JSON.stringify(scores));
};

/**
 * Main App Component
 */
function App() {
  const [squares, setSquares] = useState(Array(9).fill(null));
  const [xIsNext, setXIsNext] = useState(true);
  const [gameMode, setGameMode] = useState(null); // 'pvp', 'pvc', null (menu)
  const [isMuted, setIsMuted] = useState(false);
  const [winnerInfo, setWinnerInfo] = useState(null); // { winner: 'X', line: [] }
  const [isDraw, setIsDraw] = useState(false);

  // Score tracking
  const [scores, setScores] = useState({ p1: 0, p2: 0, draws: 0 }); // Current session scores
  const [highScores, setHighScores] = useState(loadHighScores());
  const [gamesPlayed, setGamesPlayed] = useState(0);

  // Initialize Sound (User interaction required for Web Audio Context)
  const handleStart = (mode) => {
    soundManager.init();
    setGameMode(mode);
    setSquares(Array(9).fill(null));
    setXIsNext(true);
    setWinnerInfo(null);
    setIsDraw(false);
    setScores({ p1: 0, p2: 0, draws: 0 });
    setGamesPlayed(0);
    soundManager.playClick();
  };

  const handleSquareClick = useCallback((i) => {
    if (squares[i] || winnerInfo || isDraw) return;

    // Play Click Sound
    soundManager.playClick();

    const nextSquares = squares.slice();
    nextSquares[i] = xIsNext ? 'X' : 'O';
    setSquares(nextSquares);
    setXIsNext(!xIsNext);
  }, [squares, xIsNext, winnerInfo, isDraw]);

  // Check for Win/Draw and Update Scores
  useEffect(() => {
    const win = calculateWinner(squares);
    if (win) {
      if (!winnerInfo) {
        setWinnerInfo(win);
        setGamesPlayed(prev => prev + 1);

        // Update scores based on winner
        if (win.winner === 'X') {
          setScores(prev => ({ ...prev, p1: prev.p1 + 1 }));
          soundManager.playWin();
          confetti({
            particleCount: 150,
            spread: 70,
            origin: { y: 0.6 }
          });

          // Update high scores
          if (gameMode === 'pvp') {
            setHighScores(prev => {
              const newScores = { ...prev, pvp: { ...prev.pvp, p1: Math.max(prev.pvp.p1, scores.p1 + 1) } };
              saveHighScores(newScores);
              return newScores;
            });
          } else {
            setHighScores(prev => {
              const newScores = { ...prev, pvc: { ...prev.pvc, player: Math.max(prev.pvc.player, scores.p1 + 1) } };
              saveHighScores(newScores);
              return newScores;
            });
          }
        } else { // O wins
          setScores(prev => ({ ...prev, p2: prev.p2 + 1 }));
          if (gameMode === 'pvc') {
            soundManager.playLose(); // Bot won
            setHighScores(prev => {
              const newScores = { ...prev, pvc: { ...prev.pvc, bot: Math.max(prev.pvc.bot, scores.p2 + 1) } };
              saveHighScores(newScores);
              return newScores;
            });
          } else {
            soundManager.playWin();
            confetti({
              particleCount: 150,
              spread: 70,
              origin: { y: 0.6 }
            });
            setHighScores(prev => {
              const newScores = { ...prev, pvp: { ...prev.pvp, p2: Math.max(prev.pvp.p2, scores.p2 + 1) } };
              saveHighScores(newScores);
              return newScores;
            });
          }
        }
      }
    } else if (isBoardFull(squares)) {
      if (!isDraw) {
        setIsDraw(true);
        setGamesPlayed(prev => prev + 1);
        setScores(prev => ({ ...prev, draws: prev.draws + 1 }));
        soundManager.playDraw();
      }
    }
  }, [squares, gameMode, scores.p1, scores.p2, winnerInfo, isDraw]);

  // Bot Turn Logic
  useEffect(() => {
    if (gameMode === 'pvc' && !xIsNext && !winnerInfo && !isDraw) {
      // Small delay for realism
      const timer = setTimeout(() => {
        const bestMove = getBestMove(squares, 'O');
        if (bestMove !== null) {
          handleSquareClick(bestMove);
        }
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [xIsNext, gameMode, squares, winnerInfo, isDraw, handleSquareClick]);

  const toggleMute = () => {
    const muted = soundManager.toggleMute();
    setIsMuted(muted);
  };

  const resetGame = () => {
    setSquares(Array(9).fill(null));
    setXIsNext(true);
    setWinnerInfo(null);
    setIsDraw(false);
    soundManager.playClick();
  };

  const returnToMenu = () => {
    setGameMode(null);
    setSquares(Array(9).fill(null));
    setWinnerInfo(null);
    setIsDraw(false);
  };

  return (
    <div className="app-container">
      {/* Background Ambience */}
      <div className="bg-gradient"></div>

      {/* Header / Mute */}
      <div className="header">
        <h1 className="title-glitch" data-text="NEO-TAC-TOE">NEO-TAC-TOE</h1>
        <button className="icon-btn" onClick={toggleMute}>
          {isMuted ? <FaVolumeMute /> : <FaVolumeUp />}
        </button>
      </div>

      {!gameMode ? (
        // MENU SCREEN
        <div className="menu-container">
          <div className="menu-card tilt-effect">
            <h2>SELECT MODE</h2>
            <button className="menu-btn pvp" onClick={() => handleStart('pvp')}>
              <FaUser /> vs <FaUser />
              <span>PLAYER VS PLAYER</span>
            </button>
            <button className="menu-btn pvc" onClick={() => handleStart('pvc')}>
              <FaUser /> vs <FaRobot />
              <span>PLAYER VS BOT</span>
            </button>

            {/* High Scores Display on Menu */}
            <div className="high-scores-menu">
              <h3><FaTrophy /> HIGH SCORES</h3>
              <div className="high-score-row">
                <span className="label">PVP Best P1:</span>
                <span className="value">{highScores.pvp.p1}</span>
              </div>
              <div className="high-score-row">
                <span className="label">PVP Best P2:</span>
                <span className="value">{highScores.pvp.p2}</span>
              </div>
              <div className="high-score-row">
                <span className="label">VS Bot Best:</span>
                <span className="value">{highScores.pvc.player}</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        // GAME SCREEN
        <div className="game-container">

          {/* Scoreboard */}
          <div className="scoreboard">
            <div className={`score-card p1 ${!xIsNext && !winnerInfo && !isDraw ? '' : 'active'}`}>
              <div className="score-icon"><FaUser /></div>
              <div className="score-label">{gameMode === 'pvc' ? 'YOU' : 'P1'}</div>
              <div className="score-value">{scores.p1}</div>
              {xIsNext && !winnerInfo && !isDraw && <div className="turn-indicator">⬤</div>}
            </div>

            <div className="score-divider">
              <div className="games-played">
                <FaGamepad />
                <span>{gamesPlayed}</span>
              </div>
              <div className="draws-count">{scores.draws} Draws</div>
            </div>

            <div className={`score-card p2 ${xIsNext || winnerInfo || isDraw ? '' : 'active'}`}>
              <div className="score-icon">{gameMode === 'pvc' ? <FaRobot /> : <FaUser />}</div>
              <div className="score-label">{gameMode === 'pvc' ? 'BOT' : 'P2'}</div>
              <div className="score-value">{scores.p2}</div>
              {!xIsNext && !winnerInfo && !isDraw && <div className="turn-indicator">⬤</div>}
            </div>
          </div>

          {/* High Score Badge */}
          <div className="high-score-badge">
            <FaCrown />
            <span>Best: {gameMode === 'pvc' ? highScores.pvc.player : Math.max(highScores.pvp.p1, highScores.pvp.p2)}</span>
          </div>

          <div className="status-bar">
            {winnerInfo ? (
              <span className="status-text win">
                {winnerInfo.winner === 'X' ? (gameMode === 'pvc' ? 'YOU WIN!' : 'PLAYER 1 WINS!') : (gameMode === 'pvc' ? 'BOT WINS!' : 'PLAYER 2 WINS!')}
              </span>
            ) : isDraw ? (
              <span className="status-text draw">DRAW!</span>
            ) : (
              <span className="status-text turn">
                {xIsNext ? (gameMode === 'pvc' ? 'YOUR TURN' : 'P1 TURN') : (gameMode === 'pvc' ? 'BOT THINKING...' : 'P2 TURN')}
              </span>
            )}
          </div>

          <div className="board-scene">
            <Board
              squares={squares}
              onClick={handleSquareClick}
              winningLine={winnerInfo ? winnerInfo.line : null}
            />
          </div>

          <div className="controls">
            <button className="control-btn" onClick={resetGame}>RESTART</button>
            <button className="control-btn secondary" onClick={returnToMenu}>MENU</button>
          </div>
        </div>
      )}

      {/* Winner Overlay (Optional, but "Super Dynamic UI" requested) */}
      {(winnerInfo || isDraw) && (
        <div className="result-overlay" onClick={resetGame}>
          <div className="result-content">
            <h1>{winnerInfo ? (winnerInfo.winner === 'X' ? (gameMode === 'pvc' ? 'YOU WIN!' : 'P1 WINS!') : (gameMode === 'pvc' ? 'BOT WINS!' : 'P2 WINS!')) : 'DRAW'}</h1>
            <div className="result-scores">
              <span>{gameMode === 'pvc' ? 'YOU' : 'P1'}: {scores.p1}</span>
              <span>-</span>
              <span>{gameMode === 'pvc' ? 'BOT' : 'P2'}: {scores.p2}</span>
            </div>
            <p>Click to Play Again</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
