const React = require('react');
const { useState } = React;

// Display a form for editing an existing game.
const EditGameForm = ({ game, onUpdateGame, onCancel }) => {
  const [title, setTitle] = useState(game.title);
  const [platform, setPlatform] = useState(game.platform);
  const [status, setStatus] = useState(game.status);
  const [rating, setRating] = useState(game.rating);
  const [submitting, setSubmitting] = useState(false);

  // Submit the updated game information.
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const success = await onUpdateGame({
        id: game._id,
        title,
        platform,
        status,
        rating: Number(rating),
      });

      if (success) {
        onCancel();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="edit-game-form" onSubmit={handleSubmit}>
      <h3>Edit Game</h3>

      <label>
        Game Title
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </label>

      <label>
        Platform
        <input
            type="text"
            list="platformSuggestions"
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
            required
        />
      </label>

      <label>
        Status
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="Want to Play">Want to Play</option>
          <option value="Playing">Playing</option>
          <option value="Completed">Completed</option>
        </select>
      </label>

      <label>
        Rating (0–10)
        <input
          type="number"
          min="0"
          max="10"
          step="1"
          value={rating}
          onChange={(e) => setRating(e.target.value)}
          required
        />
      </label>

      <div className="game-actions">
        <button type="submit" disabled={submitting}>
          {submitting ? 'Saving...' : 'Save Changes'}
        </button>

        <button
          type="button"
          className="cancel-button"
          onClick={onCancel}
          disabled={submitting}
        >
          Cancel
        </button>
      </div>
    </form>
  );
};

export default EditGameForm;