const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Schema for blacklisted rule patterns
 * Used to filter out invalid, incorrect, or problematic rules
 */
const RuleBlacklistSchema = new Schema({
  category: {
    type: String,
    required: true
  },
  conditionPattern: {
    type: String,
    required: true
  },
  effectPattern: {
    type: String,
    required: false
  },
  reason: {
    type: String,
    required: true
  },
  source: {
    type: String,
    required: false
  },
  addedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: false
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

// Add indexes for efficient queries
RuleBlacklistSchema.index({ category: 1 });

module.exports = mongoose.model('RuleBlacklist', RuleBlacklistSchema);