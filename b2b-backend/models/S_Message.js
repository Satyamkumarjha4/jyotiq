const mongoose = require("mongoose");

const MessageSchema = new mongoose.Schema({
  sessionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "S_ChatSession",
    index: true
  },
  sender: {
    type: String,
    enum: ["user", "assistant"]
  },
  message: String
}, { timestamps: true });

module.exports = mongoose.model("S_Message", MessageSchema);
