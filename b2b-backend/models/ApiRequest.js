const mongoose = require('mongoose');

const apiRequestSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  apiKeyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ApiKey'
  },
  endpoint: {
    type: String,
    required: true
  },
  method: {
    type: String,
    required: true
  },
  statusCode: Number,
  responseTime: Number, // in milliseconds
  tokensUsed: {
    type: Number,
    default: 1
  },
  errorMessage: String,
  metadata: {
    ipAddress: String,
    userAgent: String,
    agentType: String,
    frameworkUsed: String,
    chartsRequested: [String]
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

// Indexes for analytics
apiRequestSchema.index({ userId: 1, timestamp: -1 });
apiRequestSchema.index({ apiKeyId: 1, timestamp: -1 });
apiRequestSchema.index({ endpoint: 1, timestamp: -1 });
apiRequestSchema.index({ timestamp: -1 });

// TTL index to auto-delete old records after 90 days
apiRequestSchema.index({ timestamp: 1 }, { expireAfterSeconds: 7776000 });

module.exports = mongoose.model('ApiRequest', apiRequestSchema);