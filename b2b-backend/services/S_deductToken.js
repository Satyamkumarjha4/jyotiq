const TokenWallet = require("../models/S_TokenWallet");
const TokenAudit = require("../models/S_TokenAudit");
const OperationLog = require("../models/S_OperationLog");

/**
 * Deduct one token for each chat message
 * Ensures exactly one token is deducted per message with idempotency protection
 * @param {string|ObjectId} userId - User ID
 * @param {string|ObjectId} sessionId - Chat session ID
 * @param {Object} options - Additional options
 * @param {string} options.reason - Reason for deduction (default: "message_usage")
 * @param {string} options.messageId - Optional message ID for idempotency check
 * @param {string} options.messageHash - Optional message hash for duplicate detection
 * @param {Object} options.metadata - Additional metadata to store
 * @returns {Promise<Object>} Result object with balance information
 * @throws {Error} INSUFFICIENT_TOKENS if user doesn't have enough tokens
 * @throws {Error} DUPLICATE_DEDUCTION if token already deducted for this message
 */
async function deductOneToken(userId, sessionId, options = {}) {
  try {
    const { 
      reason = "message_usage", 
      clientMessageId = null,
      idempotencyKey = null,
      metadata = {} 
    } = options;

    // Validate inputs
    if (!userId) {
      throw new Error("USER_ID_REQUIRED");
    }
    if (!sessionId) {
      throw new Error("SESSION_ID_REQUIRED");
    }

    const normalizedUserId = userId.toString();
    const effectiveIdempotencyKey = (idempotencyKey || clientMessageId || "").toString().trim() || null;

    // Ensure wallet exists
    await TokenWallet.updateOne(
      { userId: normalizedUserId },
      { $setOnInsert: { userId: normalizedUserId, balance: 0, currency: "tokens", recentDeductionKeys: [] } },
      { upsert: true }
    );

    // Atomic update:
    // - balance must be >= 1
    // - if idempotency key exists, it must not already be present in recentDeductionKeys
    const query = {
      userId: normalizedUserId,
      balance: { $gte: 1 },
    };
    if (effectiveIdempotencyKey) {
      query.recentDeductionKeys = { $ne: effectiveIdempotencyKey };
    }

    const update = {
      $inc: { balance: -1 }
    };
    if (effectiveIdempotencyKey) {
      update.$push = {
        recentDeductionKeys: {
          $each: [effectiveIdempotencyKey],
          $slice: -100
        }
      };
    }

    const updateResult = await TokenWallet.findOneAndUpdate(query, update, {
      new: true,
      runValidators: true
    });

    // If updateResult is null, it means balance was less than 1
    if (!updateResult) {
      const wallet = await TokenWallet.findOne({ userId: normalizedUserId });
      const currentBalance = wallet?.balance ?? 0;

      // Distinguish duplicate vs insufficient
      if (effectiveIdempotencyKey && wallet?.recentDeductionKeys?.includes(effectiveIdempotencyKey)) {
        const dup = new Error("DUPLICATE_DEDUCTION");
        dup.code = "DUPLICATE_DEDUCTION";
        dup.balance = currentBalance;
        throw dup;
      }

      const error = new Error("INSUFFICIENT_TOKENS");
      error.code = "INSUFFICIENT_TOKENS";
      error.balance = currentBalance;
      throw error;
    }

    const wallet = updateResult;
    const balanceAfter = wallet.balance;
    const balanceBefore = balanceAfter + 1;

    // Create audit log with idempotency metadata
    try {
      await TokenAudit.create({
        userId: normalizedUserId,
        delta: -1,
        reason,
        referenceId: sessionId.toString(),
        balanceBefore,
        balanceAfter,
        idempotencyKey: effectiveIdempotencyKey || undefined,
        clientMessageId: clientMessageId || undefined,
        metadata: {
          sessionId: sessionId.toString(),
          ...(effectiveIdempotencyKey ? { idempotencyKey: effectiveIdempotencyKey } : {}),
          ...(clientMessageId ? { clientMessageId } : {}),
          ...metadata,
        },
      });
    } catch (auditErr) {
      // If audit insert fails due to duplicate key, treat as duplicate and (best-effort) restore token
      if (auditErr && auditErr.code === 11000 && effectiveIdempotencyKey) {
        // Best-effort rollback: credit token back if this was an idempotent duplicate.
        // This should be extremely rare because the wallet update is already idempotent by recentDeductionKeys,
        // but keep this for safety in case of partial failures.
        await TokenWallet.findOneAndUpdate(
          { userId: normalizedUserId },
          { $inc: { balance: 1 } },
          { new: true }
        );
        const dup = new Error("DUPLICATE_DEDUCTION");
        dup.code = "DUPLICATE_DEDUCTION";
        dup.balance = balanceAfter + 1;
        throw dup;
      }
      throw auditErr;
    }

    // Create operation log
    await OperationLog.create({
      sessionId,
      userId: normalizedUserId,
      level: "info",
      event: "token_deduct",
      message: `Deducted 1 token from ${normalizedUserId}. Balance: ${balanceBefore} → ${balanceAfter}`,
      metadata: {
        balanceBefore,
        balanceAfter,
        delta: -1,
        ...(effectiveIdempotencyKey ? { idempotencyKey: effectiveIdempotencyKey } : {}),
        ...(clientMessageId ? { clientMessageId } : {}),
        ...metadata,
      },
    });

    console.log(`[TOKEN_DEDUCT] User ${normalizedUserId} - Deducted 1 token. Balance: ${balanceBefore} → ${balanceAfter} | Session: ${sessionId}`);

    return {
      success: true,
      balanceBefore,
      balanceAfter,
      remainingBalance: balanceAfter,
      tokensDeducted: 1,
      sessionId,
      idempotencyKey: effectiveIdempotencyKey,
    };
  } catch (error) {
    // Log error
    console.error("[TOKEN_DEDUCT] Error:", {
      userId,
      sessionId,
      error: error.message,
      code: error.code,
      stack: error.stack,
    });

    // Re-throw error
    throw error;
  }
}

/**
 * Check if user has sufficient tokens
 * @param {string|ObjectId} userId - User ID
 * @param {number} requiredTokens - Number of tokens required (default: 1)
 * @returns {Promise<Object>} Check result
 */
async function checkTokenBalance(userId, requiredTokens = 1) {
  try {
    if (!userId) {
      throw new Error("USER_ID_REQUIRED");
    }

    const normalizedUserId = userId.toString();
    let wallet = await TokenWallet.findOne({ userId: normalizedUserId });

    if (!wallet) {
      // Create wallet with 0 balance if it doesn't exist
      wallet = await TokenWallet.create({ userId: normalizedUserId, balance: 0, currency: "tokens" });
    }

    const hasSufficientTokens = wallet.balance >= requiredTokens;

    return {
      hasSufficientTokens,
      balance: wallet.balance,
      required: requiredTokens,
      canProceed: hasSufficientTokens,
    };
  } catch (error) {
    console.error("[TOKEN_CHECK] Error:", error);
    throw error;
  }
}

/**
 * Get user's token balance
 * @param {string|ObjectId} userId - User ID
 * @returns {Promise<Object>} Wallet balance
 */
async function getTokenBalance(userId) {
  try {
    if (!userId) {
      throw new Error("USER_ID_REQUIRED");
    }

    const normalizedUserId = userId.toString();
    let wallet = await TokenWallet.findOne({ userId: normalizedUserId });

    if (!wallet) {
      // Create wallet with 0 balance if it doesn't exist
      wallet = await TokenWallet.create({ userId: normalizedUserId, balance: 0, currency: "tokens" });
    }

    return {
      userId: normalizedUserId,
      balance: wallet.balance,
      currency: wallet.currency,
      updatedAt: wallet.updatedAt,
    };
  } catch (error) {
    console.error("[TOKEN_BALANCE] Error:", error);
    throw error;
  }
}

/**
 * Add tokens to user's wallet (for purchases, credits, etc.)
 * @param {string|ObjectId} userId - User ID
 * @param {number} amount - Amount of tokens to add
 * @param {Object} options - Additional options
 * @param {string} options.reason - Reason for adding tokens
 * @param {string} options.referenceId - Reference ID (e.g., order ID, payment ID)
 * @param {Object} options.metadata - Additional metadata
 * @returns {Promise<Object>} Result object
 */
async function addTokens(userId, amount, options = {}) {
  try {
    const { reason = "token_purchase", referenceId = null, metadata = {} } = options;

    if (!userId) {
      throw new Error("USER_ID_REQUIRED");
    }
    if (!amount || amount <= 0) {
      throw new Error("INVALID_AMOUNT");
    }

    const normalizedUserId = userId.toString();
    const incAmount = Math.floor(amount);

    // Atomic add
    const updatedWallet = await TokenWallet.findOneAndUpdate(
      { userId: normalizedUserId },
      {
        $inc: { balance: incAmount },
        $setOnInsert: { currency: "tokens", recentDeductionKeys: [] }
      },
      { new: true, upsert: true, runValidators: true }
    );

    const balanceAfter = updatedWallet.balance;
    const balanceBefore = balanceAfter - incAmount;

    // Create audit log
    await TokenAudit.create({
      userId: normalizedUserId,
      delta: incAmount,
      reason,
      referenceId,
      balanceBefore,
      balanceAfter,
      metadata: { ...metadata },
    });

    console.log(`[TOKEN_ADD] User ${normalizedUserId} - Added ${incAmount} tokens. Balance: ${balanceBefore} → ${balanceAfter}`);

    return {
      success: true,
      balanceBefore,
      balanceAfter,
      tokensAdded: incAmount,
      remainingBalance: balanceAfter,
    };
  } catch (error) {
    console.error("[TOKEN_ADD] Error:", error);
    throw error;
  }
}

module.exports = {
  deductOneToken,
  checkTokenBalance,
  getTokenBalance,
  addTokens,
};
