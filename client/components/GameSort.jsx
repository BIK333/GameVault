import React from 'react';

// Allow users to change the order of their games.
const GameSort = ({ sort, setSort }) => (
    <div className="game-sort">
        <label htmlFor="gameSort">Sort By</label>

        <select
            id="gameSort"
            value={sort}
            onChange={(event) => setSort(event.target.value)}
        >
            <option value="newest">Recently Added</option>
            <option value="oldest">Oldest Added</option>
            <option value="titleAZ">Title (A-Z)</option>
            <option value="titleZA">Title (Z-A)</option>
            <option value="ratingHigh">Highest Rated</option>
            <option value="ratingLow">Lowest Rated</option>
        </select>
    </div>
);

export default GameSort;