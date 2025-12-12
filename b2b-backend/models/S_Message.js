// models/Message.js
const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const MessageSchema = new Schema({
  sessionId: { type: Schema.Types.ObjectId, ref: "ChatSession", required: true, index: true },
  role: { type: String, enum: ["user", "assistant", "system", "tool"], required: true },
  content: { type: String, required: true },
  metadata: Schema.Types.Mixed,
  tokens: { type: Number, default: 0 },
  visible: { type: Boolean, default: true },
}, { timestamps: { createdAt: true, updatedAt: false } });

module.exports = mongoose.models.Message || mongoose.model("Message", MessageSchema);
