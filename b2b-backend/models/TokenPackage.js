// models/TokenPackage.js
const mongoose = require('mongoose');

const tokenPackageSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  name: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true
  },
  tokens: {
    type: Number,
    required: true
  },
  bonusTokens: {
    type: Number,
    default: 0
  },
  description: String,
  features: [String],
  isActive: {
    type: Boolean,
    default: true
  },
  popular: {
    type: Boolean,
    default: false
  },
  order: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Add index for faster lookups
// tokenPackageSchema.index({ code: 1 });
tokenPackageSchema.index({ isActive: 1 });

const TokenPackage = mongoose.model('TokenPackage', tokenPackageSchema);

module.exports = TokenPackage;