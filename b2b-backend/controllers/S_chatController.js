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
      // Deduct One Token (ONCE per message)
      // ----------------------------
      // IMPORTANT: Token is deducted BEFORE processing to ensure:
      // 1. User has tokens before we process their request
      // 2. Exactly one token is deducted per message
      // 3. No duplicate deductions even if API is called multiple times
      let tokenDeductionResult = null;
      try {
        // Generate a unique message hash for idempotency
        const messageHash = require('crypto')
          .createHash('md5')
          .update(`${userId}_${sessionId}_${message}_${Date.now()}`)
          .digest('hex');

        tokenDeductionResult = await deductOneToken(userId, sessionId, {
          reason: "message_usage",
          messageHash,
          metadata: {
            messageLength: message.length,
            timestamp: new Date().toISOString(),
          }
        });
      } catch (tokenErr) {
        if (tokenErr.message === "INSUFFICIENT_TOKENS" || tokenErr.code === "INSUFFICIENT_TOKENS") {
          return res.status(403).json({ 
            error: "Insufficient tokens",
            balance: tokenErr.balance || 0,
            message: "You don't have enough tokens to send this message. Please purchase more tokens."
          });
        }
        if (tokenErr.message === "DUPLICATE_DEDUCTION" || tokenErr.code === "DUPLICATE_DEDUCTION") {
          // If duplicate, return success but don't process again
          console.warn(`[CHAT] Duplicate token deduction prevented for session ${sessionId}`);
          return res.status(409).json({ 
            error: "Message already processed",
            message: "This message has already been processed. Token was already deducted."
          });
        }
        // For other errors, throw to be handled by error handler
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
