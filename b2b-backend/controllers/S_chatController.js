// src/controllers/chat.controller.js
const Message = require("../models/S_Message");
const ChatSession = require("../models/S_ChatSession");
const llmController = require("./S_LLMController");
const TokenAudit = require("../models/S_TokenAudit");
const OperationLog = require("../models/S_OperationLog");

const COST_PER_MESSAGE = 1; // fixed token cost

module.exports = {
  async getMessages(req, res, next) {
    try {
      const { sessionId } = req.params;
      if (!sessionId) return res.status(400).json({ error: "sessionId required" });

      const messages = await Message.find({ sessionId }).sort({ createdAt: 1 });
      return res.json({ messages });
    } catch (err) {
      next(err);
    }
  },

  async sendMessage(req, res, next) {
    try {
      const { sessionId } = req.params;
      const { userId, message: userMessage, userMeta } = req.body;

      if (!sessionId || !userMessage) {
        return res.status(400).json({ error: "sessionId and message are required" });
      }

      // 🧾 Wallet injected by checkBalance middleware
      const wallet = req.wallet;

      // 🔻 Deduct 1 token BEFORE calling LLM
      wallet.balance = wallet.balance - COST_PER_MESSAGE;
      await wallet.save();

      // 🧾 Create TokenAudit entry
      await TokenAudit.create({
        userId,
        delta: -COST_PER_MESSAGE,
        reason: "message",
        referenceId: sessionId,
        balanceAfter: wallet.balance,
      });

      await OperationLog.create({
        sessionId,
        level: "info",
        event: "token_debit",
        message: `Deducted ${COST_PER_MESSAGE} token for LLM call`,
        meta: { userId, balanceAfter: wallet.balance },
      });

      // 💬 Save user message
      const userMsgDoc = await Message.create({
        sessionId,
        role: "user",
        content: userMessage,
        metadata: userMeta || null,
      });

      // Load session
      const session = await ChatSession.findById(sessionId);
      if (!session) return res.status(404).json({ error: "session not found" });

      const recentMessages = await Message.find({ sessionId }).sort({ createdAt: -1 }).limit(8);
      const history = recentMessages.reverse().map(m => ({ role: m.role, content: m.content }));

      // LLM input
      const llmInput = {
        kundliSnapshot: session.kundliSnapshot,
        question: userMessage,
        user: { id: userId, meta: userMeta || {} },
        history,
        sessionId,
        modelConfig: session.modelConfig,
      };

      const parsed = await llmController.processMessageAndParse(llmInput);

      // 💬 Save assistant reply
      const assistantDoc = await Message.create({
        sessionId,
        role: "assistant",
        content: parsed.llmResponseMarkdown || parsed.raw || "",
        metadata: {
          confidence: parsed.confidence || null,
          parsed: parsed.parsed || null,
        },
        tokens: parsed.tokens || 0,
      });

      return res.json({
        cost: COST_PER_MESSAGE,
        remainingTokens: wallet.balance,
        assistant: {
          messageId: assistantDoc._id,
          markdown: parsed.llmResponseMarkdown,
          confidence: parsed.confidence,
        },
      });
    } catch (err) {
      next(err);
    }
  },
};
