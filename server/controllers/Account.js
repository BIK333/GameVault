const models = require('../models');
const bcrypt = require('bcrypt');
const Account = models.Account;

const loginPage = (req, res) => res.render('login');

// Step 8 - Destroy the session when logging out
const logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({
        error: 'Unable to log out',
      });
    }

    res.clearCookie('sessionid');
    return res.redirect('/');
  });
};

// Step 10 - Create an account and start a session
const signup = async (req, res) => {
  const username = `${req.body.username || ''}`;
  const pass = `${req.body.pass || ''}`;
  const pass2 = `${req.body.pass2 || ''}`;

  if (!username || !pass || !pass2) {
    return res.status(400).json({
      error: 'All fields are required!',
    });
  }

  if (pass !== pass2) {
    return res.status(400).json({
      error: 'Passwords do not match!',
    });
  }

  try {
    const hash = await Account.generateHash(pass);

    const newAccount = new Account({
      username,
      password: hash,
    });

    await newAccount.save();

    // Save the newly created account in the session
    req.session.account = Account.toAPI(newAccount);

    return res.json({ redirect: '/maker' });
  } catch (err) {
    console.error(err);

    if (err.code === 11000) {
      return res.status(400).json({
        error: 'Username already in use!',
      });
    }

    return res.status(500).json({
      error: 'An error occurred!',
    });
  }
};

// Step 9 - Authenticate and start a session
const login = (req, res) => {
  const username = `${req.body.username || ''}`;
  const pass = `${req.body.pass || ''}`;

  if (!username || !pass) {
    return res.status(400).json({
      error: 'All fields are required!',
    });
  }

  return Account.authenticate(username, pass, (err, account) => {
    if (err || !account) {
      return res.status(401).json({
        error: 'Wrong username or password!',
      });
    }

    // Save the authenticated account in the session
    req.session.account = Account.toAPI(account);

    return res.json({ redirect: '/maker' });
  });
};

// Change the logged-in user's password.
const changePassword = async (req, res) => {
  const { currentPassword, newPassword, confirmPassword } = req.body;

  if (!req.session || !req.session.account) {
    return res.status(401).json({
      error: 'You must be logged in.',
    });
  }

  if (
    typeof currentPassword !== 'string'
    || typeof newPassword !== 'string'
    || typeof confirmPassword !== 'string'
    || !currentPassword
    || !newPassword
    || !confirmPassword
  ) {
    return res.status(400).json({
      error: 'All fields are required.',
    });
  }

  if (newPassword !== confirmPassword) {
    return res.status(400).json({
      error: 'New passwords do not match.',
    });
  }

  if (newPassword.length < 8) {
    return res.status(400).json({
      error: 'New password must be at least 8 characters.',
    });
  }

  if (Buffer.byteLength(newPassword, 'utf8') > 72) {
    return res.status(400).json({
      error: 'New password is too long.',
    });
  }

  if (currentPassword === newPassword) {
    return res.status(400).json({
      error: 'New password must be different from your current password.',
    });
  }

  try {
    const account = await Account.findById(req.session.account._id);

    if (!account) {
      return res.status(404).json({
        error: 'Account not found.',
      });
    }

    const validPassword = await bcrypt.compare(
      currentPassword,
      account.password,
    );

    if (!validPassword) {
      return res.status(401).json({
        error: 'Current password is incorrect.',
      });
    }

    account.password = await Account.generateHash(newPassword);

    await account.save();

    return res.status(200).json({
      message: 'Password changed successfully!',
    });
  } catch (err) {
    console.error('Error changing password:', err);

    return res.status(500).json({
      error: 'Unable to change password.',
    });
  }
};

// Retrieve the logged-in user's account information.
const getAccount = async (req, res) => {
  try {
    const account = await Account.findById(req.session.account._id);

    if (!account) {
      return res.status(404).json({
        error: 'Account not found.',
      });
    }

    return res.status(200).json({
      username: account.username,
      premium: account.premium === true,
    });
  } catch (err) {
    console.error('Error retrieving account:', err);

    return res.status(500).json({
      error: 'Unable to retrieve account.',
    });
  }
};

// Update the user's simulated premium membership.
const togglePremium = async (req, res) => {
  const { premium } = req.body;

  if (typeof premium !== 'boolean') {
    return res.status(400).json({
      error: 'Invalid membership selection.',
    });
  }

  try {
    const account = await Account.findById(req.session.account._id);

    if (!account) {
      return res.status(404).json({
        error: 'Account not found.',
      });
    }

    account.premium = premium;

    await account.save();

    req.session.account = Account.toAPI(account);

    return res.status(200).json({
      premium: account.premium,
      message: account.premium
        ? 'GameVault Premium activated!'
        : 'Switched to the free membership.',
    });
  } catch (err) {
    console.error('Error updating membership:', err);

    return res.status(500).json({
      error: 'Unable to update membership.',
    });
  }
};

module.exports = {
  loginPage,
  logout,
  signup,
  login,
  changePassword,
  getAccount,
  togglePremium,
};
