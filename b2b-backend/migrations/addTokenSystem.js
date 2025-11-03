// migrations/addTokenSystem.js
const mongoose = require('mongoose');
const { User } = require('../models');
const TokenService = require('../services/TokenService');

async function runMigration() {
  try {
    console.log('Starting token system migration...');

    // 1. Create default token packages
    console.log('Creating default token packages...');
    await TokenService.createDefaultPackages();

    // 2. Initialize token balance for existing users
    console.log('Initializing token balances for existing users...');
    const users = await User.find({});
    
    for (const user of users) {
      try {
        await TokenService.initializeUserTokens(user._id);
        console.log(`✓ Initialized tokens for user: ${user.email}`);
      } catch (error) {
        console.error(`✗ Failed to initialize tokens for user ${user.email}:`, error.message);
      }
    }

    // 3. Add isAdmin field to User model if not exists
    console.log('Updating user schema...');
    await User.updateMany(
      { isAdmin: { $exists: false } },
      { $set: { isAdmin: false } }
    );

    // 4. Set specific admin users (update with your admin emails)
    const adminEmails = ['admin@astroai.com']; // Add your admin emails here
    await User.updateMany(
      { email: { $in: adminEmails } },
      { $set: { isAdmin: true } }
    );
    console.log(`✓ Set ${adminEmails.length} admin users`);

    console.log('Migration completed successfully!');
  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  }
}

// Run migration if called directly
if (require.main === module) {
  mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost/astroai')
    .then(() => {
      console.log('Connected to MongoDB');
      return runMigration();
    })
    .then(() => {
      console.log('Migration finished');
      process.exit(0);
    })
    .catch(error => {
      console.error('Migration error:', error);
      process.exit(1);
    });
}

module.exports = runMigration;