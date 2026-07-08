const mongoose = require('mongoose');
const config = require('../config');

const connectDB = async () => {
  try {
    if (!config.mongoose.url) {
      throw new Error('MONGODB_URI is not defined in the environment variables');
    }

    const dbName = config.dbName || '';
    const baseUrl = config.mongoose.url.replace(/\/+$/, ''); // remove trailing slash
    const fullUrl = dbName ? `${baseUrl}/${dbName}` : baseUrl;
    const conn = await mongoose.connect(fullUrl, config.mongoose.options);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

// Monitor mongoose connection events
mongoose.connection.on('disconnected', () => {
  console.warn('MongoDB connection disconnected');
});

mongoose.connection.on('error', (err) => {
  console.error(`MongoDB connection event error: ${err.message}`);
});

// If the Node process ends, close the Mongoose connection
process.on('SIGINT', async () => {
  await mongoose.connection.close();
  console.log('Mongoose connection disconnected through app termination');
  process.exit(0);
});

module.exports = connectDB;
