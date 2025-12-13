const ChatSession = require("../models/S_ChatSession");
const Message = require("../models/S_Message");
const OperationLog = require("../models/S_OperationLog");

const { deductOneToken } = require("../services/S_deductToken");
const { streamLLMResponse } = require("./0_LLMController");

module.exports = {
  // ----------------------------
  // Retrieve messages
  // ----------------------------
  async getMessages(req, res, next) {
    try {
      const { sessionId } = req.params;
      const messages = await Message.find({ sessionId }).sort({ createdAt: 1 });

      return res.json({ success: true, messages });
    } catch (err) {
      next(err);
    }
  },

  // ----------------------------
  // Send message (Streaming)
  // ----------------------------
  async sendMessage(req, res, next) {
    try {
      const { sessionId } = req.params;
      const { userId, message } = req.body;

      if (!message) {
        return res.status(400).json({ error: "Message is required" });
      }

      // Validate session
      const session = await ChatSession.findById(sessionId);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }

      // ----------------------------
      // Deduct One Token
      // ----------------------------
      try {
        await deductOneToken(userId, sessionId);
      } catch (tokenErr) {
        if (tokenErr.message === "INSUFFICIENT_TOKENS") {
          return res.status(403).json({ error: "Insufficient tokens" });
        }
        throw tokenErr;
      }

      // ----------------------------
      // Save User Message
      // ----------------------------
      await Message.create({
        sessionId,
        sender: "user",
        message
      });

      await OperationLog.create({
        sessionId,
        userId,
        level: "info",
        event: "user_message",
        message: message
      });

      // ----------------------------
      // Fetch recent message history
      // ----------------------------
      const history = await Message.find({ sessionId })
        .sort({ createdAt: 1 })
        .limit(10);

      // ----------------------------
      // STREAM LLM RESPONSE
      // ----------------------------
      const fullResponse = await streamLLMResponse({
        snapshot: session.kundliSnapshot,
        history,
        userMessage: message,
        sessionId,
        res
      });

      // ----------------------------
      // Save Assistant Message
      // ----------------------------
      if (fullResponse) {
        await Message.create({
          sessionId,
          sender: "assistant",
          message: fullResponse
        });

        await OperationLog.create({
          sessionId,
          userId,
          level: "info",
          event: "assistant_message_saved",
          message: fullResponse.slice(0, 200) + "..."
        });
      }

    } catch (err) {
      next(err);
    }
  }
};
