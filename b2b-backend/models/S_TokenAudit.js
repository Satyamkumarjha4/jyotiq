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
  metadata: Schema.Types.Mixed,
}, { timestamps: { createdAt: true, updatedAt: false } });

module.exports = mongoose.models.TokenAudit || mongoose.model("TokenAudit", TokenAuditSchema);
