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

    const mongoOptions = {};
    if (process.env.MONGODB_DB_NAME) {
      mongoOptions.dbName = process.env.MONGODB_DB_NAME;
    }

    await mongoose.connect(process.env.MONGODB_URI, mongoOptions);
    const dbName = mongoose.connection?.name;
    console.log(`✅ MongoDB connected${dbName ? ` (db: ${dbName})` : ''}`);

    // Ensure critical collections + indexes exist (production-safe; autoIndex may be off)
    try {
      const TokenWallet = require('../models/S_TokenWallet');
      const TokenAudit = require('../models/S_TokenAudit');
      const OperationLog = require('../models/S_OperationLog');

      // Create collections (no-op if already exist)
      await Promise.allSettled([
        TokenWallet.createCollection(),
        TokenAudit.createCollection(),
        OperationLog.createCollection(),
      ]);

      // Ensure indexes
      await Promise.allSettled([
        TokenWallet.syncIndexes(),
        TokenAudit.syncIndexes(),
        OperationLog.syncIndexes(),
      ]);

      console.log('✅ MongoDB token collections/indexes ensured');
    } catch (indexErr) {
      console.warn('⚠️  MongoDB index/collection ensure failed:', indexErr.message);
    }
  } catch (err) {
    console.error('❌ MongoDB connection error:', err.message);
    console.warn('⚠️  Server will continue without MongoDB connection.');
    // Don't exit process - allow server to run without MongoDB
    // Some features may not work, but server should still start
  }
};

module.exports = connectDB;