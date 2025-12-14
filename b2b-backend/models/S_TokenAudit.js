// models/TokenAudit.js
const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const TokenAuditSchema = new Schema({
  userId: { type: String, required: true, index: true },
  delta: { type: Number, required: true },
  reason: String,
  referenceId: String,
  balanceBefore: Number,
  balanceAfter: Number,
  // Idempotency key to ensure a message is only charged once
  idempotencyKey: { type: String, index: true },
  // Optional: client provided message id
  clientMessageId: { type: String, index: true },
  metadata: Schema.Types.Mixed,
}, { timestamps: { createdAt: true, updatedAt: false } });

// Prevent double-charging for the same idempotencyKey per user
TokenAuditSchema.index(
  { userId: 1, idempotencyKey: 1 },
  { unique: true, sparse: true }
);

module.exports = mongoose.models.TokenAudit || mongoose.model("TokenAudit", TokenAuditSchema);
