// models/TokenAudit.js
const mongoose = require("mongoose");

const TokenAuditSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },

  delta: { type: Number, required: true }, // +1 / -1

  reason: {
    type: String,
    enum: ["llm_usage", "llm_refund", "wallet_purchase", "admin_credit"]
  },

  referenceId: String, // sessionId / orderId

  balanceBefore: Number,
  balanceAfter: Number,

  idempotencyKey: {
    type: String,
    index: true
  }

}, { timestamps: { createdAt: true } });

TokenAuditSchema.index(
  { userId: 1, idempotencyKey: 1 },
  { unique: true, sparse: true }
);

module.exports = mongoose.model("TokenAudit", TokenAuditSchema);
