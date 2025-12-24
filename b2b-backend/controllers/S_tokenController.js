// src/controllers/token.controller.js
const TokenWallet = require("../models/S_TokenWallet");
const TokenAudit = require("../models/S_TokenAudit");
const OperationLog = require("../models/S_OperationLog");
const { addTokens, getTokenBalance } = require("../services/S_deductToken");

// ⛽ CREDIT TOKENS (add tokens to wallet)
module.exports.creditTokens = async (req, res, next) => {
  try {
    const { userId, amount, reason, referenceId } = req.body;
    if (!userId || !amount) return res.status(400).json({ error: "userId and amount are required" });

    const incAmount = Math.floor(Number(amount));
    if (!Number.isFinite(incAmount) || incAmount <= 0) {
      return res.status(400).json({ error: "INVALID_AMOUNT" });
    }

    const result = await addTokens(userId.toString(), incAmount, {
      reason: reason || "credit",
      referenceId: referenceId || null,
      metadata: { source: "manual_credit" }
    });

    const wallet = await TokenWallet.findOne({ userId: userId.toString() });

    // Log
    await OperationLog.create({
      sessionId: null,
      event: "credit_tokens",
      level: "info",
      message: `Credited ${incAmount} tokens`,
      meta: { userId, amount: incAmount },
    });

    return res.json({
      success: true,
      wallet,
      balanceBefore: result.balanceBefore,
      balanceAfter: result.balanceAfter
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

    const decAmount = Math.floor(Number(amount));
    if (!Number.isFinite(decAmount) || decAmount <= 0) {
      return res.status(400).json({ error: "INVALID_AMOUNT" });
    }

    // For compatibility with existing endpoints, support multi-token debits.
    // Use a single atomic update to ensure balance cannot go negative.
    const normalizedUserId = userId.toString();
    const updatedWallet = await TokenWallet.findOneAndUpdate(
      { userId: normalizedUserId, balance: { $gte: decAmount } },
      { $inc: { balance: -decAmount } },
      { new: true, runValidators: true }
    );

    if (!updatedWallet) {
      const wallet = await TokenWallet.findOne({ userId: normalizedUserId });
      return res.status(400).json({ error: "INSUFFICIENT_BALANCE", balance: wallet?.balance ?? 0 });
    }

    const balanceAfter = updatedWallet.balance;
    const balanceBefore = balanceAfter + decAmount;

    await TokenAudit.create({
      userId: normalizedUserId,
      delta: -decAmount,
      reason: reason || "debit",
      referenceId: referenceId || null,
      balanceBefore,
      balanceAfter,
      metadata: { source: "manual_debit" }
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
      balanceBefore,
      balanceAfter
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

    // Only allow fetching own wallet
    const authUserId =
      req.userId?.toString() ||
      req.user?.id?.toString() ||
      req.user?._id?.toString();
    if (!authUserId || authUserId !== userId.toString()) {
      return res.status(403).json({ success: false, error: "UNAUTHORIZED" });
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

    const balanceInfo = await getTokenBalance(userId);

    return res.json({
      success: true,
      balance: balanceInfo.balance,
      currency: balanceInfo.currency,
      userId: balanceInfo.userId,
      updatedAt: balanceInfo.updatedAt,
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

    // Only allow fetching own audit
    const authUserId =
      req.userId?.toString() ||
      req.user?.id?.toString() ||
      req.user?._id?.toString();
    if (!authUserId || authUserId !== userId.toString()) {
      return res.status(403).json({ success: false, error: "UNAUTHORIZED" });
    }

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
