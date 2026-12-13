const React = require('react');
const { useState } = React;

const EditGameForm = require('./EditGameForm.jsx').default;

// Display an individual game and its available actions.
const GameCard = ({ game, onUpdateGame, onDeleteGame }) => {
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Confirm before permanently deleting a game.
  const handleDelete = async () => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${game.title}?`,
    );

    if (!confirmed) {
      return;
    }

    setDeleting(true);

    try {
      await onDeleteGame(game._id);
    } finally {
      setDeleting(false);
    }
  };

  if (editing) {
    return (
      <article className="game-card">
        <EditGameForm
          game={game}
          onUpdateGame={onUpdateGame}
          onCancel={() => setEditing(false)}
        />
      </article>
    );
  }

  return (
    <article className="game-card">
      <h3>{game.title}</h3>

      <p>Platform: {game.platform}</p>
      <p>Status: {game.status}</p>
      <p>Rating: {game.rating} / 10</p>

      <div className="game-actions">
        <button
          type="button"
          className="edit-button"
          onClick={() => setEditing(true)}
          disabled={deleting}
        >
          Edit
        </button>

        <button
          type="button"
          className="delete-button"
          onClick={handleDelete}
          disabled={deleting}
        >
          {deleting ? 'Deleting...' : 'Delete'}
        </button>
      </div>
    </article>
  );
};

export default GameCard;