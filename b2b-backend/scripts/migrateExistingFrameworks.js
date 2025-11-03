require('dotenv').config();
const mongoose = require('mongoose');
const { AnalysisFramework } = require('../models');
const vectorService = require('../services/vectorService');
const connectDB = require('../config/database');

async function clearPineconeIndex() {
  try {
    // Initialize vector service if not already done
    if (!vectorService.index) {
      await vectorService.initialize();
    }
    // Delete all vectors in the index
    // await vectorService.index.deleteAll();
    await vectorService.index.deleteMany({ deleteAll: true });


    console.log('🧹 Cleared all vectors from Pinecone index');
  } catch (error) {
    console.error('❌ Failed to clear Pinecone index:', error);
    throw error;
  }
}

async function migrateFrameworksToPinecone() {
  try {
    // Connect to MongoDB
    await connectDB();
    console.log('📊 Connected to MongoDB');

    // Initialize vector service
    await vectorService.initialize();
    console.log('🔗 Vector service initialized');

    // Clear Pinecone index before migration
    await clearPineconeIndex();

    // Fetch all frameworks
    const frameworks = await AnalysisFramework.find({}).lean();
    console.log(`📚 Found ${frameworks.length} frameworks to migrate`);

    // Migrate in batches
    const batchSize = 50;
    for (let i = 0; i < frameworks.length; i += batchSize) {
      const batch = frameworks.slice(i, i + batchSize);
      await vectorService.storeFrameworksBatch(batch);
      console.log(`✅ Migrated batch ${Math.floor(i / batchSize) + 1} of ${Math.ceil(frameworks.length / batchSize)}`);
      
      // Small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    console.log('🎉 Migration completed successfully!');
    // Only exit if run directly, not when imported as a module
    if (require.main === module) {
      process.exit(0);
    }
  } catch (error) {
    console.error('❌ Migration failed:', error);
    if (require.main === module) {
      process.exit(1);
    } else {
      throw error;
    }
  }
}

// Export for API usage
module.exports = { migrateFrameworksToPinecone };

// Run migration if executed directly
if (require.main === module) {
  migrateFrameworksToPinecone();
}