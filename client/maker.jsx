const React = require('react');
const { useState, useEffect } = React;
const { createRoot } = require('react-dom/client');

const AddGameForm = require('./components/AddGameForm.jsx').default;
const GameLibrary = require('./components/GameLibrary.jsx').default;
const GameFilter = require('./components/GameFilter.jsx').default;
const GameStats = require('./components/GameStats.jsx').default;
const ChangePasswordForm = require('./components/ChangePasswordForm.jsx').default;
const PremiumMembership = require('./components/PremiumMembership.jsx').default;
const PremiumStats = require('./components/PremiumStats.jsx').default;
const PlatformSuggestions = require('./components/PlatformSuggestions.jsx').default;

// Main GameVault application.
const App = () => {
  const [games, setGames] = useState([]);
  const [filter, setFilter] = useState('All');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [premium, setPremium] = useState(false);
  const [username, setUsername] = useState('');
  const [accountLoaded, setAccountLoaded] = useState(false);
  const [accountError, setAccountError] = useState('');

  // Retrieve the logged-in user's games.
  const loadGames = async () => {
    try {
      const response = await fetch('/getGames');

      if (!response.ok) {
        throw new Error('Could not load your games.');
      }

      const data = await response.json();
      setGames(data.games);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Retrieve account information and membership status.
  const loadAccount = async () => {
    try {
      const response = await fetch('/getAccount');

      if (!response.ok) {
        throw new Error('Could not load account information.');
      }

      const data = await response.json();

      setUsername(data.username);
      setPremium(data.premium);
      setAccountLoaded(true);
      setAccountError('');
    } catch (err) {
      setAccountError(err.message);
    }
  };

  useEffect(() => {
    loadGames();
    loadAccount();
  }, []);

// Send a new game to the server.
const addGame = async (gameData) => {
    setError('');
    setMessage('');

    try {
      const response = await fetch('/addGame', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(gameData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Could not add game.');
      }

      setMessage('Game added successfully!');
      await loadGames();

      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
};

  // Update an existing game in the library.
const updateGame = async (gameData) => {
    setError('');
    setMessage('');
  
    try {
      const response = await fetch('/updateGame', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(gameData),
      });
  
      const data = await response.json();
  
      if (!response.ok) {
        throw new Error(data.error || 'Could not update game.');
      }
  
      setMessage(data.message);
      await loadGames();
  
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
};

// Remove a game from the library.
const deleteGame = async (id) => {
    setError('');
    setMessage('');
  
    try {
      const response = await fetch('/deleteGame', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id }),
      });
  
      const data = await response.json();
  
      if (!response.ok) {
        throw new Error(data.error || 'Could not delete game.');
      }
  
      setMessage(data.message);
      await loadGames();
  
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
};

  const filteredGames = filter === 'All'
    ? games
    : games.filter((game) => game.status === filter);

  return (
    <main className="gamevault-app">
      <h1>
        GameVault
        {premium && <span className="premium-label">PREMIUM</span>}
      </h1>

      {username && <h3>Welcome, {username}!</h3>}

      <p>
        Track your games, organize your collection, and monitor your progress.
      </p>

      {accountError && (
        <p className="error-message">{accountError}</p>
      )}

      <button
        type="button"
        className="settings-toggle"
        aria-expanded={showSettings}
        onClick={() => setShowSettings(!showSettings)}
      >
        {showSettings ? 'Close Settings' : 'Account Settings'}
      </button>

      {showSettings && (
        <>
          <ChangePasswordForm />

          {accountLoaded && (
            <PremiumMembership
              premium={premium}
              onMembershipChange={setPremium}
            />
          )}
        </>
      )}

      {error && <p className="error-message">{error}</p>}
      {message && <p className="success-message">{message}</p>}
      
      <PlatformSuggestions />
      
      <AddGameForm onAddGame={addGame} />

      <GameStats games={games} />

      {accountLoaded && (
        <PremiumStats premium={premium} games={games} />
      )}

      <section className="library-section">
        <h2>My Game Library</h2>

        <GameFilter filter={filter} setFilter={setFilter} />

        {loading ? (
          <p>Loading your games...</p>
        ) : (
            <GameLibrary
            games={filteredGames}
            onUpdateGame={updateGame}
            onDeleteGame={deleteGame}
            />
        )}
      </section>
    </main>
  );
};

// Initialize the React application.
const init = () => {
  const root = createRoot(document.getElementById('app'));
  root.render(<App />);
};

window.onload = init;