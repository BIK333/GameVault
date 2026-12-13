const models = require('../models');

const { Game } = models;

// Display the GameVault library page.
const libraryPage = (req, res) => {
  if (!req.session || !req.session.account) {
    return res.redirect('/');
  }

  return res.render('app');
};

// Save a new game to the logged-in user's library.
const addGame = async (req, res) => {
  const { title, platform, status, rating } = req.body;

  if (!req.session.account) {
    return res.status(401).json({
      error: 'You must be logged in.',
    });
  }

  if (!title || !platform) {
    return res.status(400).json({
      error: 'Title and platform are required.',
    });
  }

  try {
    const newGame = await Game.create({
      title,
      platform,
      status: status || 'Want to Play',
      rating: rating === undefined || rating === '' ? 0 : Number(rating),
      owner: req.session.account._id,
    });

    return res.status(201).json({
      message: 'Game added successfully.',
      game: newGame,
    });
  } catch (err) {
    console.error('Error adding game:', err);

    if (err.name === 'ValidationError') {
      return res.status(400).json({
        error: 'Invalid game information.',
      });
    }

    return res.status(500).json({
      error: 'Unable to add game.',
    });
  }
};

// Retrieve only the games owned by the logged-in user.
const getGames = async (req, res) => {
  if (!req.session.account) {
    return res.status(401).json({
      error: 'You must be logged in.',
    });
  }

  try {
    const games = await Game.find({
      owner: req.session.account._id,
    }).sort({ dateAdded: -1 });

    return res.status(200).json({
      games,
    });
  } catch (err) {
    console.error('Error retrieving games:', err);

    return res.status(500).json({
      error: 'Unable to retrieve games.',
    });
  }
};

// Retrieve advanced statistics for premium members.
const getPremiumStats = async (req, res) => {
  try {
    const account = await models.Account.findById(
      req.session.account._id,
    );

    if (!account || !account.premium) {
      return res.status(403).json({
        error: 'Premium membership is required.',
      });
    }

    const games = await Game.find({
      owner: req.session.account._id,
    });

    const ratedGames = games.filter((game) => game.rating > 0);

    const averageRating = ratedGames.length > 0
      ? ratedGames.reduce((sum, game) => sum + game.rating, 0)
        / ratedGames.length
      : 0;

    const highestRated = ratedGames.length > 0
      ? ratedGames.reduce((best, game) => (
        game.rating > best.rating ? game : best
      ))
      : null;

    const platforms = new Set(
      games.map((game) => game.platform.trim().toLowerCase()),
    );

    return res.status(200).json({
      averageRating: Number(averageRating.toFixed(1)),
      highestRated: highestRated ? highestRated.title : 'None',
      highestRating: highestRated ? highestRated.rating : 0,
      platformCount: platforms.size,
      ratedGameCount: ratedGames.length,
    });
  } catch (err) {
    console.error('Error retrieving premium statistics:', err);

    return res.status(500).json({
      error: 'Unable to retrieve premium statistics.',
    });
  }
};

// Update a game belonging to the logged-in user.
const updateGame = async (req, res) => {
  const { id, title, platform, status, rating } = req.body;

  if (
    typeof id !== 'string'
    || !/^[a-fA-F0-9]{24}$/.test(id)
    || typeof title !== 'string'
    || !title.trim()
    || typeof platform !== 'string'
    || !platform.trim()
    || typeof status !== 'string'
    || !status.trim()
  ) {
    return res.status(400).json({
      error: 'Invalid or missing game information.',
    });
  }

  const numericRating = Number(rating);

  if (
    rating === undefined
    || rating === null
    || rating === ''
    || !Number.isFinite(numericRating)
    || numericRating < 0
    || numericRating > 10
  ) {
    return res.status(400).json({
      error: 'Rating must be between 0 and 10.',
    });
  }

  try {
    const updatedGame = await Game.findOneAndUpdate(
      {
        _id: id,
        owner: req.session.account._id,
      },
      {
        title: title.trim(),
        platform: platform.trim(),
        status,
        rating: numericRating,
      },
      {
        returnDocument: 'after',
        runValidators: true,
      },
    );

    if (!updatedGame) {
      return res.status(404).json({
        error: 'Game not found.',
      });
    }

    return res.status(200).json({
      message: 'Game updated successfully!',
      game: updatedGame,
    });
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({
        error: 'Invalid game information.',
      });
    }

    console.error('Error updating game:', err);

    return res.status(500).json({
      error: 'Unable to update game.',
    });
  }
};

// Delete a game belonging to the logged-in user.
const deleteGame = async (req, res) => {
  const { id } = req.body;

  if (typeof id !== 'string' || !/^[a-fA-F0-9]{24}$/.test(id)) {
    return res.status(400).json({
      error: 'A valid game ID is required.',
    });
  }

  try {
    const deletedGame = await Game.findOneAndDelete({
      _id: id,
      owner: req.session.account._id,
    });

    if (!deletedGame) {
      return res.status(404).json({
        error: 'Game not found.',
      });
    }

    return res.status(200).json({
      message: 'Game deleted successfully!',
    });
  } catch (err) {
    console.error('Error deleting game:', err);

    return res.status(500).json({
      error: 'Unable to delete game.',
    });
  }
};

// Export a premium user's game collection as a CSV file.
const exportGames = async (req, res) => {
  try {
    const account = await models.Account.findById(
      req.session.account._id,
    );

    if (!account || !account.premium) {
      return res.status(403).json({
        error: 'Premium membership is required.',
      });
    }

    const games = await Game.find({
      owner: req.session.account._id,
    }).sort({ dateAdded: -1 });

    // Format values safely for CSV files.
    const escapeCSV = (value) => {
      let text = String(value ?? '');

      if (/^\s*[=+\-@]/.test(text) || /^[\t\r\n]/.test(text)) {
        text = `'${text}`;
      }

      return `"${text.replace(/"/g, '""')}"`;
    };

    const rows = games.map((game) => [
      game.title,
      game.platform,
      game.status,
      game.rating,
      game.dateAdded.toISOString(),
    ].map(escapeCSV).join(','));

    const csv = [
      'Title,Platform,Status,Rating,Date Added',
      ...rows,
    ].join('\r\n');

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');

    res.setHeader(
      'Content-Disposition',
      'attachment; filename="gamevault-library.csv"',
    );

    return res.status(200).send(csv);
  } catch (err) {
    console.error('Error exporting games:', err);

    return res.status(500).json({
      error: 'Unable to export game collection.',
    });
  }
};

module.exports = {
  libraryPage,
  addGame,
  getGames,
  getPremiumStats,
  updateGame,
  deleteGame,
  exportGames,
};