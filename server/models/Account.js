const bcrypt = require('bcrypt');
const mongoose = require('mongoose');

const saltRounds = 10;

let AccountModel = {};

// Account database schema
const AccountSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    trim: true,
    unique: true,
    match: /^[A-Za-z0-9_\-.]{1,16}$/,
  },
  password: {
    type: String,
    required: true,
  },
  createdDate: {
    type: Date,
    default: Date.now,
  },
  premium: {
    type: Boolean,
    default: false,
  },
});

// Return account information without the password
AccountSchema.statics.toAPI = (doc) => ({
  username: doc.username,
  _id: doc._id,
  premium: doc.premium === true,
});

// Hash the user's password
AccountSchema.statics.generateHash = (password) => bcrypt.hash(password, saltRounds);

// Check the user's login credentials
AccountSchema.statics.authenticate = async (username, password, callback) => {
  try {
    const doc = await AccountModel.findOne({ username }).exec();

    if (!doc) {
      return callback();
    }

    const match = await bcrypt.compare(password, doc.password);

    if (match) {
      return callback(null, doc);
    }

    return callback();
  } catch (err) {
    return callback(err);
  }
};

AccountModel = mongoose.model('Account', AccountSchema);
module.exports = AccountModel;