const mongoose = require('mongoose');

async function connectToDatabase() {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/user_management';
  await mongoose.connect(mongoUri);
}

module.exports = connectToDatabase;