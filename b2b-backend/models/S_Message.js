const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const MessageSchema = new Schema(
  {
    sessionId: {
      type: Schema.Types.ObjectId,
      ref: "ChatSession",
      required: true,
      index: true
    },

    // "user" or "assistant"
    sender: {
      type: String,
      enum: ["user", "assistant"],
      required: true
    },

    // actual message text
    message: {
      type: String,
      required: true
    },

    // optional raw LLM metadata
    meta: {
      type: Object,
      default: {}
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Message", MessageSchema);
