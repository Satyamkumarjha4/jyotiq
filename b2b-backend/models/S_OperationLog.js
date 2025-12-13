// models/OperationLog.js
const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const OperationLogSchema = new Schema({
  sessionId: { type: Schema.Types.ObjectId, index: true, required: false },
  userId: { type: String, index: true, required: false },
  level: { type: String, enum: ["debug","info","warn","error"], default: "info" },
  event: { type: String },
  message: { type: String },
  metadata: Schema.Types.Mixed,
  meta: Schema.Types.Mixed, // Keep for backward compatibility
}, { timestamps: { createdAt: true, updatedAt: false } });

module.exports = mongoose.models.OperationLog || mongoose.model("OperationLog", OperationLogSchema);
