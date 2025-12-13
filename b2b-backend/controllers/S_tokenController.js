// src/controllers/token.controller.js
const TokenWallet = require("../models/S_TokenWallet");
const TokenAudit = require("../models/S_TokenAudit");
const OperationLog = require("../models/S_OperationLog");

// ⛽ CREDIT TOKENS (add tokens to wallet)
module.exports.creditTokens = async (req, res, next) => {
  try {
    const { userId, amount, reason, referenceId } = req.body;
    if (!userId || !amount) return res.status(400).json({ error: "userId and amount are required" });

    // Add tokens (create wallet if not exists)
    const updatedWallet = await TokenWallet.findOneAndUpdate(
      { userId },
      { $inc: { balance: amount } },
      { new: true, upsert: true }
    );

    // Audit entry
    await TokenAudit.create({
      userId,
      delta: amount,
      reason: reason || "credit",
      referenceId: referenceId || null,
      balanceAfter: updatedWallet.balance,
    });

    // Log
    await OperationLog.create({
      sessionId: null,
      event: "credit_tokens",
      level: "info",
      message: `Credited ${amount} tokens`,
      meta: { userId, amount },
    });

    return res.json({
      success: true,
      wallet: updatedWallet,
    });
  } catch (err) {
    next(err);
  }
};

// ⛽ DEBIT TOKENS (atomic deduction)
module.exports.debitTokens = async (req, res, next) => {
  try {
    const { userId, amount, reason, referenceId } = req.body;
    if (!userId || !amount) return res.status(400).json({ error: "userId and amount are required" });

    // Deduct tokens only if balance >= amount (atomic)
    const updatedWallet = await TokenWallet.findOneAndUpdate(
      { userId, balance: { $gte: amount } },
      { $inc: { balance: -amount } },
      { new: true }
    );

    if (!updatedWallet) {
      return res.status(400).json({ error: "INSUFFICIENT_BALANCE" });
    }

    // Audit entry
    await TokenAudit.create({
      userId,
      delta: -amount,
      reason: reason || "debit",
      referenceId: referenceId || null,
      balanceAfter: updatedWallet.balance,
    });

    // Log
    await OperationLog.create({
      sessionId: null,
      event: "debit_tokens",
      level: "info",
      message: `Debited ${amount} tokens`,
      meta: { userId, amount },
    });

    return res.json({
      success: true,
      wallet: updatedWallet,
    });
  } catch (err) {
    next(err);
  }
};

// 🧾 GET CURRENT WALLET BALANCE (by userId param)
module.exports.getWallet = async (req, res, next) => {
  try {
    const { userId } = req.params;
    if (!userId) {
      return res.status(400).json({ 
        success: false,
        error: "USER_ID_REQUIRED",
        message: "userId required in URL params"
      });
    }

    let wallet = await TokenWallet.findOne({ userId });

    if (!wallet) {
      // Auto-create wallet with 0 balance
      wallet = await TokenWallet.create({ userId, balance: 0, currency: "tokens" });
    }

    return res.json({
      success: true,
      balance: wallet.balance,
      wallet,
    });
  } catch (err) {
    console.error("[TOKEN] Get wallet error:", err);
    next(err);
  }
};

// 🧾 GET CURRENT USER BALANCE (from authenticated user)
module.exports.getCurrentUserBalance = async (req, res, next) => {
  try {
    // Get userId from authenticated user
    const userId = req.user?.id?.toString() || 
                   req.user?._id?.toString() || 
                   req.user?.userId?.toString() ||
                   req.body?.userId ||
                   req.params?.userId;

    if (!userId) {
      return res.status(400).json({ 
        success: false,
        error: "USER_ID_REQUIRED",
        message: "userId not found in request. Please ensure you are authenticated."
      });
    }

    let wallet = await TokenWallet.findOne({ userId });

    if (!wallet) {
      // Auto-create wallet with 0 balance
      wallet = await TokenWallet.create({ userId, balance: 0, currency: "tokens" });
    }

    return res.json({
      success: true,
      balance: wallet.balance,
      currency: wallet.currency,
      userId: wallet.userId,
      updatedAt: wallet.updatedAt,
    });
  } catch (err) {
    console.error("[TOKEN] Get current user balance error:", err);
    next(err);
  }
};

// 📜 GET TOKEN AUDIT HISTORY
module.exports.getTokenAudit = async (req, res, next) => {
  try {
    const { userId } = req.params;
    if (!userId) return res.status(400).json({ error: "userId required" });

    const limit = parseInt(req.query.limit || "50", 10);

    const logs = await TokenAudit.find({ userId })
      .sort({ createdAt: -1 })
      .limit(limit);

    return res.json({
      success: true,
      audit: logs,
    });
  } catch (err) {
    next(err);
  }
};
