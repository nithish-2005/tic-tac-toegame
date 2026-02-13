
import React, { useRef, useEffect } from 'react';
import Square from './Square';
import './Board.css';

const Board = ({ squares, onClick, winningLine }) => {
    const boardRef = useRef(null);

    useEffect(() => {
        const board = boardRef.current;
        if (!board) return;

        const handleMouseMove = (e) => {
            const rect = board.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;

            // Calculate rotation based on cursor position relative to center
            // Max rotation: 15 degrees
            const xMulti = 15;
            const yMulti = 15;

            const rotateX = -1 * (y / (rect.height / 2)) * xMulti;
            const rotateY = (x / (rect.width / 2)) * yMulti;

            board.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        };

        const handleMouseLeave = () => {
            // Smoothly return to center/default 20deg tilt
            board.style.transform = `perspective(1000px) rotateX(20deg) rotateY(0deg)`;
        };

        // Attach to window or parent container for broader range or board itself
        // For "environment feel", attaching to window is better but let's stick to container for controlled effect
        // Actually, attaching to board's parent container is best.
        const container = board.parentElement;
        if (container) {
            container.addEventListener('mousemove', handleMouseMove);
            container.addEventListener('mouseleave', handleMouseLeave);
        }

        // Default initial tilt
        board.style.transform = `perspective(1000px) rotateX(20deg) rotateY(0deg)`;

        return () => {
            if (container) {
                container.removeEventListener('mousemove', handleMouseMove);
                container.removeEventListener('mouseleave', handleMouseLeave);
            }
        };
    }, []);

    return (
        <div className="board-wrapper">
            <div className="board" ref={boardRef}>
                {squares.map((square, i) => (
                    <Square
                        key={i}
                        value={square}
                        onClick={() => onClick(i)}
                        isWinningSquare={winningLine && winningLine.includes(i)}
                    />
                ))}
                {/* Glow behind board for atmosphere */}
                <div className="board-glow"></div>
            </div>
        </div>
    );
};

export default Board;
