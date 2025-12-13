const mongoose = require('mongoose');

/**
 * Connect to MongoDB
 * Gracefully handles missing MONGODB_URI
 */
const connectDB = async () => {
  try {
    // Check if MongoDB URI is configured
    if (!process.env.MONGODB_URI) {
      console.warn('⚠️  MONGODB_URI not set. MongoDB connection will be skipped.');
      console.warn('   Set MONGODB_URI in your .env file to enable MongoDB.');
      return;
    }

    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB connected');
  } catch (err) {
    console.error('❌ MongoDB connection error:', err.message);
    console.warn('⚠️  Server will continue without MongoDB connection.');
    // Don't exit process - allow server to run without MongoDB
    // Some features may not work, but server should still start
  }
};

module.exports = connectDB;