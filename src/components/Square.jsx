
import React from 'react';
import './Square.css';

const Square = ({ value, onClick, isWinningSquare }) => {
    return (
        <button
            className={`square ${value ? 'filled' : ''} ${isWinningSquare ? 'winning' : ''} ${value === 'X' ? 'x-style' : 'o-style'}`}
            onClick={onClick}
        >
            <div className="content">
                {value}
            </div>
        </button>
    );
};

export default Square;
