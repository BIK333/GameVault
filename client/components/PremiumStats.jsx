const React = require('react');
const { useState, useEffect } = React;

// Display advanced statistics for premium members.
const PremiumStats = ({ premium, games }) => {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    setStats(null);
    setError('');

    // Retrieve statistics from the protected server endpoint.
    const loadStats = async () => {
      try {
        const response = await fetch('/getPremiumStats');
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Unable to load statistics.');
        }

        if (active) {
          setStats(data);
        }
      } catch (err) {
        if (active) {
          setError(err.message);
        }
      }
    };

    if (premium) {
      loadStats();
    }

    return () => {
      active = false;
    };
  }, [premium, games]);

  if (!premium) {
    return (
      <section className="premium-stats locked-premium">
        <h2>Advanced Statistics</h2>
        <p>This feature is available to GameVault Premium members.</p>
        <p>Visit Account Settings to activate the premium demo.</p>
      </section>
    );
  }

  return (
    <section className="premium-stats">
      <h2>Advanced Statistics</h2>

      {error && <p className="error-message">{error}</p>}

      {!stats && !error && <p>Loading statistics...</p>}

      {stats && (
        <div className="premium-stats-grid">
          <div className="premium-stat">
            <h3>Average Rating</h3>
            <p>{stats.averageRating} / 10</p>
          </div>

          <div className="premium-stat">
            <h3>Highest-Rated Game</h3>
            <p>{stats.highestRated}</p>
            <p>{stats.highestRating} / 10</p>
          </div>

          <div className="premium-stat">
            <h3>Unique Platforms</h3>
            <p>{stats.platformCount}</p>
          </div>

          <div className="premium-stat">
            <h3>Rated Games</h3>
            <p>{stats.ratedGameCount}</p>
          </div>
        </div>
      )}
    </section>
  );
};

export default PremiumStats;