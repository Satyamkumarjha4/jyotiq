const mongoose = require('mongoose');
const TokenPackage = require('../models/TokenPackage');
require('dotenv').config();

async function initTokenPackages() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    // Define default packages
    const defaultPackages = [
      {
        code: 'starter',
        name: 'Starter Pack',
        price: 99,
        tokens: 10,
        bonusTokens: 0,
        description: 'Perfect for trying our services',
        features: ['10 chat messages', 'Basic astrology insights', 'Email support'],
        popular: false,
        order: 1
      },
      {
        code: 'popular',
        name: 'Popular Pack',
        price: 299,
        tokens: 35,
        bonusTokens: 5,
        description: 'Most chosen by our users',
        features: ['35 chat messages', '5 bonus tokens', 'Premium insights', 'Priority support'],
        popular: true,
        order: 2
      },
      {
        code: 'premium',
        name: 'Premium Pack',
        price: 499,
        tokens: 60,
        bonusTokens: 15,
        description: 'Best value for regular users',
        features: ['60 chat messages', '15 bonus tokens', 'Advanced predictions', 'Phone support'],
        popular: false,
        order: 3
      },
      {
        code: 'ultimate',
        name: 'Ultimate Pack',
        price: 999,
        tokens: 150,
        bonusTokens: 50,
        description: 'For astrology enthusiasts',
        features: ['150 chat messages', '50 bonus tokens', 'Detailed reports', 'Personal astrologer access'],
        popular: false,
        order: 4
      }
    ];

    // Upsert packages
    for (const pkg of defaultPackages) {
      await TokenPackage.findOneAndUpdate(
        { code: pkg.code },
        pkg,
        { upsert: true, new: true }
      );
    }

    console.log('Token packages initialized successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error initializing token packages:', error);
    process.exit(1);
  }
}

initTokenPackages();