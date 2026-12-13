import React from 'react';

// Search for games by title.
const GameSearch = ({ search, setSearch }) => (
    <div className="game-search">
        <label htmlFor="gameSearch">Search Games</label>

        <input
            id="gameSearch"
            type="search"
            placeholder="Search by game title..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
        />
    </div>
);

export default GameSearch;