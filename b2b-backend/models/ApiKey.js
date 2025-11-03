// models/ApiKey.js
const mongoose = require('mongoose');

const apiKeySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  key: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  name: {
    type: String,
    required: true,
    default: 'Default API Key'
  },
  description: {
    type: String
  },
  status: {
    type: String,
    enum: ['active', 'suspended', 'expired', 'revoked'],
    default: 'active'
  },
  permissions: [{
    type: String,
    enum: ['chat', 'search', 'frameworks', 'charts', 'all'],
    default: ['chat']
  }],
  rateLimit: {
    requestsPerMinute: {
      type: Number,
      default: 10
    },
    requestsPerHour: {
      type: Number,
      default: 100
    },
    requestsPerDay: {
      type: Number,
      default: 1000
    }
  },
  metadata: {
    createdBy: String,
    lastUsedAt: Date,
    lastUsedIp: String,
    totalRequests: {
      type: Number,
      default: 0
    }
  },
  expiresAt: Date,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Index for faster queries
apiKeySchema.index({ userId: 1, status: 1 });
apiKeySchema.index({ createdAt: -1 });

module.exports = mongoose.model('ApiKey', apiKeySchema);