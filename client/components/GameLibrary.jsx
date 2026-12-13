const React = require('react');

const GameCard = require('./GameCard.jsx').default;

// Display all games matching the current library filter.
const GameLibrary = ({ games, onUpdateGame, onDeleteGame }) => {
  if (games.length === 0) {
    return (
      <p className="empty-library">
        No games found. Add a game to your collection!
      </p>
    );
  }

  return (
    <div className="game-library">
      {games.map((game) => (
        <GameCard
          key={game._id}
          game={game}
          onUpdateGame={onUpdateGame}
          onDeleteGame={onDeleteGame}
        />
      ))}
    </div>
  );
};

export default GameLibrary;