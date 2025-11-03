// models/TokenBalance.js
const mongoose = require('mongoose');

const tokenBalanceSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  totalTokens: {
    type: Number,
    default: 0,
    min: 0
  },
  usedTokens: {
    type: Number,
    default: 0,
    min: 0
  },
  availableTokens: {
    type: Number,
    default: 0,
    min: 0
  },
  freeTokensUsed: {
    type: Number,
    default: 0
  },
  freeTokensLimit: {
    type: Number,
    default: 10 // 10 free requests for new users
  },
  lastPurchaseAt: Date,
  tokenExpiry: Date,
  lowTokenAlert: {
    enabled: {
      type: Boolean,
      default: true
    },
    threshold: {
      type: Number,
      default: 10
    },
    lastAlertSent: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Virtual for checking if user has tokens
tokenBalanceSchema.virtual('hasTokens').get(function() {
  return this.availableTokens > 0 || (this.freeTokensUsed < this.freeTokensLimit);
});

// Method to deduct tokens
tokenBalanceSchema.methods.deductTokens = async function(amount = 1) {
  // First check if user can use free tokens
  if (this.freeTokensUsed < this.freeTokensLimit) {
    this.freeTokensUsed += amount;
    await this.save();
    return {
      success: true,
      tokenType: 'free',
      remainingFreeTokens: this.freeTokensLimit - this.freeTokensUsed,
      remainingPaidTokens: this.availableTokens
    };
  }
  
  // Check if user has paid tokens
  if (this.availableTokens >= amount) {
    this.availableTokens -= amount;
    this.usedTokens += amount;
    await this.save();
    return {
      success: true,
      tokenType: 'paid',
      remainingFreeTokens: 0,
      remainingPaidTokens: this.availableTokens
    };
  }
  
  return {
    success: false,
    error: 'Insufficient tokens',
    remainingFreeTokens: Math.max(0, this.freeTokensLimit - this.freeTokensUsed),
    remainingPaidTokens: this.availableTokens
  };
};

// Method to add tokens
tokenBalanceSchema.methods.addTokens = async function(amount, expiryDays = 365) {
  this.totalTokens += amount;
  this.availableTokens += amount;
  this.lastPurchaseAt = new Date();
  
  // Update expiry to the later date
  const newExpiry = new Date();
  newExpiry.setDate(newExpiry.getDate() + expiryDays);
  
  if (!this.tokenExpiry || newExpiry > this.tokenExpiry) {
    this.tokenExpiry = newExpiry;
  }
  
  await this.save();
  return this;
};

module.exports = mongoose.model('TokenBalance', tokenBalanceSchema);