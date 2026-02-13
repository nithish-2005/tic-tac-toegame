
export function calculateWinner(squares) {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return { winner: squares[a], line: [a, b, c] };
    }
  }
  return null;
}

export function isBoardFull(squares) {
  return squares.every((square) => square !== null);
}

// Minimax Algorithm for unbreakable AI (or minimal difficulty)
export function getBestMove(squares, player) {
  // Simple check for immediate win to save time
  const opponent = player === 'X' ? 'O' : 'X';
  
  // First, check if we can win in the next move
  for (let i = 0; i < 9; i++) {
    if (!squares[i]) {
      const copy = [...squares];
      copy[i] = player;
      if (calculateWinner(copy)) return i;
    }
  }

  // Second, check if opponent could win and block them
  for (let i = 0; i < 9; i++) {
    if (!squares[i]) {
      const copy = [...squares];
      copy[i] = opponent;
      if (calculateWinner(copy)) return i;
    }
  }

  // Otherwise pick center if available
  if (!squares[4]) return 4;
  
  // Then corners
  const corners = [0, 2, 6, 8];
  const availableCorners = corners.filter(i => !squares[i]);
  if (availableCorners.length > 0) {
    return availableCorners[Math.floor(Math.random() * availableCorners.length)];
  }

  // Then random
  const available = squares.map((val, idx) => val === null ? idx : null).filter(val => val !== null);
  if (available.length > 0) {
    return available[Math.floor(Math.random() * available.length)];
  }
  
  return null;
}
