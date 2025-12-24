const ChatSession = require("../models/S_ChatSession");
const Message = require("../models/S_Message");
const tokenService = require('../services/token.service');
const { streamLLMResponse } = require("./S_LLMController");
const mongoose = require("mongoose");

module.exports = {

  /* ----------------------------------
     GET CHAT MESSAGES
  ----------------------------------- */
  async getMessages(req, res, next) {
    try {
      const { sessionId } = req.params;

      if (!mongoose.Types.ObjectId.isValid(sessionId)) {
        return res.status(400).json({ error: "INVALID_SESSION_ID" });
      }

      const messages = await Message.find({ sessionId })
        .sort({ createdAt: 1 });

      res.json({ success: true, messages });

    } catch (err) {
      next(err);
    }
  },

  /* ----------------------------------
     SEND CHAT MESSAGE
  ----------------------------------- */
  async sendMessage(req, res, next) {
    const { sessionId } = req.params;
    const userId = req.userId;
    const { message } = req.body;
    let tokenDeducted = false;

    try {
      if (!mongoose.Types.ObjectId.isValid(sessionId)) {
        return res.status(400).json({ error: "INVALID_SESSION_ID" });
      }

      if (!message || !message.trim()) {
        return res.status(400).json({ error: "MESSAGE_REQUIRED" });
      }

      const session = await ChatSession.findById(sessionId);
      if (!session) {
        return res.status(404).json({ error: "SESSION_NOT_FOUND" });
      }

      if (session.userId !== userId) {
        return res.status(403).json({ error: "UNAUTHORIZED" });
      }

      console.log("[CHAT] User:", userId);
      console.log("[CHAT] Session:", sessionId);
      console.log("[CHAT] Message:", message);

      // 🪙 Deduct token
      await tokenService.debit(userId, 1, {
      type: "usage",
      description: "LLM chat request",
      sessionId
    });
    tokenDeducted = true;

      // Save USER message
      await Message.create({
        sessionId,
        sender: "user",
        message: message.trim()
      });

      const history = await Message.find({ sessionId })
        .sort({ createdAt: 1 })
        .limit(10);

      // Call LLM
      const reply = await streamLLMResponse({
        snapshot: session.kundliSnapshot,
        history,
        userMessage: message.trim(),
        sessionCategory: session.category,
        sessionId,
        res
      });

      // ✅ SAVE ONLY STRING (NO OBJECT!)
      if (reply?.success && reply?.data?.answerMarkdown) {
        await Message.create({
          sessionId,
          sender: "assistant",
          message: reply.data.answerMarkdown
        });
      }

    } catch (err) {
      console.error("[CHAT][ERROR]", err);

      // 🔁 Refund token on failure
      if (tokenDeducted) {
      try {
        await tokenService.credit(userId, 1, {
          type: "refund",
          description: "LLM failure refund",
          sessionId
        });
      } catch (refundErr) {
        console.error("[CHAT][REFUND_FAILED]", refundErr);
        // At this point, log + alert (rare case)
      }
    }

      if (!res.headersSent) {
        next(err);
      }
    }
  }
};
