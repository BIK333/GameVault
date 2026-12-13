import React from 'react';

// Filter the game library by completion status.
const GameFilter = ({ filter, setFilter }) => (
    <div className="game-filter">
        <label htmlFor="gameFilter">Filter by Status</label>

        <select
            id="gameFilter"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
        >
            <option value="All">All Games</option>
            <option value="Want to Play">Want to Play</option>
            <option value="Playing">Playing</option>
            <option value="Completed">Completed</option>
        </select>
    </div>
);

export default GameFilter;