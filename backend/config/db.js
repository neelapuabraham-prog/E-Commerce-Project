const mongoose = require('mongoose');

async function connectDB(uri) {
  const mongoUri = uri || process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ecocart';
  mongoose.set('strictQuery', true);
  await mongoose.connect(mongoUri);
  console.log(`Connected to MongoDB: ${mongoose.connection.name}`);
  return mongoose.connection;
}

module.exports = connectDB;
