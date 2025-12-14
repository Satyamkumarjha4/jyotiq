// models/OperationLog.js
const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const { getIO } = require("../config/realtime");

const OperationLogSchema = new Schema({
  sessionId: { type: Schema.Types.ObjectId, index: true, required: false },
  userId: { type: String, index: true, required: false },
  level: { type: String, enum: ["debug","info","warn","error"], default: "info" },
  event: { type: String },
  message: { type: String },
  metadata: Schema.Types.Mixed,
  meta: Schema.Types.Mixed, // Keep for backward compatibility
}, { timestamps: { createdAt: true, updatedAt: false } });

function emitRealtimeLog(doc) {
  const io = getIO();
  if (!io) return;

  // Minimal payload for dashboards (avoid large metadata dumps)
  io.emit("operation_log", {
    _id: doc._id?.toString?.() || doc._id,
    sessionId: doc.sessionId?.toString?.() || doc.sessionId || null,
    userId: doc.userId || null,
    level: doc.level,
    event: doc.event,
    message: doc.message,
    createdAt: doc.createdAt,
  });
}

OperationLogSchema.post("save", function(doc) {
  try { emitRealtimeLog(doc); } catch (_) {}
});

OperationLogSchema.post("insertMany", function(docs) {
  try {
    if (Array.isArray(docs)) {
      for (const doc of docs) emitRealtimeLog(doc);
    }
  } catch (_) {}
});

module.exports = mongoose.models.OperationLog || mongoose.model("OperationLog", OperationLogSchema);
