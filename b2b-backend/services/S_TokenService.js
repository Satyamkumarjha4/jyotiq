// services/token.service.js
const TokenWallet = require("../models/S_TokenWallet");
const TokenAudit = require("../models/S_TokenAudit");

class TokenService {
  async getOrCreateWallet(userId) {
    let wallet = await TokenWallet.findOne({ userId });
    if (!wallet) {
      wallet = await TokenWallet.create({
        userId,
        balance: 20 // 🎁 lifetime free tokens
      });
    }
    return wallet;
  }

  // 🔥 ONE TOKEN PER CHAT
  async deductForLLM({ userId, sessionId }) {
    const wallet = await TokenWallet.findOneAndUpdate(
      { userId, balance: { $gte: 1 } },
      { $inc: { balance: -1 } },
      { new: true }
    );

    if (!wallet) {
      const err = new Error("INSUFFICIENT_TOKENS");
      err.code = "INSUFFICIENT_TOKENS";
      throw err;
    }

    await TokenAudit.create({
      userId,
      delta: -1,
      reason: "llm_usage",
      referenceId: sessionId,
      balanceBefore: wallet.balance + 1,
      balanceAfter: wallet.balance,
      idempotencyKey: sessionId
    });

    return wallet.balance;
  }

  // 🔁 REFUND ON FAILURE
  async refundLLM({ userId, sessionId }) {
    const wallet = await TokenWallet.findOneAndUpdate(
      { userId },
      { $inc: { balance: 1 } },
      { new: true }
    );

    if (!wallet) return;

    await TokenAudit.create({
      userId,
      delta: +1,
      reason: "llm_refund",
      referenceId: sessionId,
      balanceBefore: wallet.balance - 1,
      balanceAfter: wallet.balance,
      idempotencyKey: `refund_${sessionId}`
    });
  }

  // 💳 SQL WALLET → TOKEN CREDIT
  async creditFromSQLWallet({ userId, tokens, orderId }) {
    const wallet = await TokenWallet.findOneAndUpdate(
      { userId },
      { $inc: { balance: tokens } },
      { new: true, upsert: true }
    );

    await TokenAudit.create({
      userId,
      delta: tokens,
      reason: "wallet_purchase",
      referenceId: orderId,
      balanceBefore: wallet.balance - tokens,
      balanceAfter: wallet.balance
    });

    return wallet.balance;
  }
}

module.exports = new TokenService();
