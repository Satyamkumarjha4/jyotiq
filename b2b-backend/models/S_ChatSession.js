// models/ChatSession.js
const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const ChatSessionSchema = new Schema({
  userId: { type: String, required: true, index: true },
  kundliId: { type: String, required: true, index: true },
  title: { type: String },
  kundliSnapshot: {
    summary: String,
    essentials: Schema.Types.Mixed,
    generatedAt: Date,
  },
  modelConfig: {
    modelName: String,
    temperature: Number,
    maxTokens: Number,
  },
  status: { type: String, enum: ["active", "closed", "archived"], default: "active" },
}, { timestamps: true });

module.exports = mongoose.models.ChatSession || mongoose.model("ChatSession", ChatSessionSchema);
