const mongoose = require("mongoose");

const ChatSessionSchema = new mongoose.Schema({
  userId: {
    type: Number, // ✅ sso_login.id ONLY
    required: true,
    index: true
  },

  category: {
    type: String,
    enum: ["general", "career", "love", "health", "wealth", "travel"],
    required: true
  },

  title: String,

  kundliSnapshot: {
    summary: String,
    essentials: Object,
    charts: Object,
    generatedAt: Date
  },

  modelConfig: {
    modelName: String,
    temperature: Number,
    maxTokens: Number
  },

  status: {
    type: String,
    enum: ["active", "archived"],
    default: "active"
  }
}, { timestamps: true });

module.exports = mongoose.model("S_ChatSession", ChatSessionSchema);
