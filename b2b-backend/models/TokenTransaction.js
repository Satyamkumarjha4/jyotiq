// models/TokenTransaction.js
const mongoose = require('mongoose');

const tokenTransactionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['purchase', 'usage', 'refund', 'bonus', 'admin_credit', 'admin_debit'],
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  balance: {
    before: Number,
    after: Number
  },
  description: String,
  metadata: {
    packageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TokenPackage'
    },
    paymentId: String,
    orderId: String,
    sessionId: String,
    apiKeyId: String,
    endpoint: String,
    agentType: String,
    ipAddress: String,
    userAgent: String
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded'],
    default: 'completed'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes for performance
tokenTransactionSchema.index({ userId: 1, createdAt: -1 });
tokenTransactionSchema.index({ type: 1, status: 1 });
tokenTransactionSchema.index({ 'metadata.sessionId': 1 });
tokenTransactionSchema.index({ 'metadata.apiKeyId': 1 });

module.exports = mongoose.model('TokenTransaction', tokenTransactionSchema);