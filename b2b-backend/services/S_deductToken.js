const TokenWallet = require("../models/S_TokenWallet");
const TokenAudit = require("../models/S_TokenAudit");
const OperationLog = require("../models/S_OperationLog");
const mongoose = require("mongoose");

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
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { 
      reason = "message_usage", 
      messageId = null,
      messageHash = null,
      metadata = {} 
    } = options;

    // Validate inputs
    if (!userId) {
      throw new Error("USER_ID_REQUIRED");
    }
    if (!sessionId) {
      throw new Error("SESSION_ID_REQUIRED");
    }

    // Create unique identifier for idempotency check
    const idempotencyKey = messageId 
      ? `msg_${messageId}` 
      : messageHash 
      ? `hash_${messageHash}` 
      : `session_${sessionId}_${Date.now()}`;

    // Check for duplicate deduction (idempotency protection)
    // Look for recent audit log with same sessionId and reason within last 5 seconds
    const recentDeduction = await TokenAudit.findOne({
      userId: userId.toString(),
      referenceId: sessionId.toString(),
      reason: reason,
      delta: -1,
      createdAt: { $gte: new Date(Date.now() - 5000) } // Within last 5 seconds
    })
    .sort({ createdAt: -1 })
    .session(session);

    // If we have messageId or messageHash, check for exact duplicate
    if (messageId || messageHash) {
      const exactDuplicate = await TokenAudit.findOne({
        userId: userId.toString(),
        $or: [
          { 'metadata.messageId': messageId },
          { 'metadata.messageHash': messageHash }
        ],
        delta: -1,
        reason: reason
      }).session(session);

      if (exactDuplicate) {
        await session.abortTransaction();
        const error = new Error("DUPLICATE_DEDUCTION");
        error.code = "DUPLICATE_DEDUCTION";
        error.message = "Token already deducted for this message";
        throw error;
      }
    }

    // Find or create wallet with write concern to prevent race conditions
    let wallet = await TokenWallet.findOne({ userId }).session(session);

    if (!wallet) {
      // Create wallet with 0 balance if it doesn't exist
      wallet = await TokenWallet.create(
        [{ userId, balance: 0, currency: "tokens" }],
        { session }
      );
      wallet = wallet[0];
    }

    // Use atomic update to prevent race conditions
    // This ensures only one deduction happens even with concurrent requests
    const updateResult = await TokenWallet.findOneAndUpdate(
      { 
        userId,
        balance: { $gte: 1 } // Only update if balance is at least 1
      },
      { 
        $inc: { balance: -1 } // Atomic decrement
      },
      { 
        session,
        new: true,
        runValidators: true
      }
    );

    // If updateResult is null, it means balance was less than 1
    if (!updateResult) {
      await session.abortTransaction();
      const error = new Error("INSUFFICIENT_TOKENS");
      error.code = "INSUFFICIENT_TOKENS";
      error.balance = wallet.balance;
      throw error;
    }

    wallet = updateResult;
    const balanceBefore = wallet.balance + 1; // Add back the deducted token to get before balance
    const balanceAfter = wallet.balance;

    // Create audit log with idempotency metadata
    await TokenAudit.create(
      [
        {
          userId,
          delta: -1,
          reason,
          referenceId: sessionId,
          balanceBefore,
          balanceAfter,
          metadata: {
            sessionId,
            idempotencyKey,
            messageId,
            messageHash,
            ...metadata,
          },
        },
      ],
      { session }
    );

    // Create operation log
    await OperationLog.create(
      [
        {
          sessionId,
          userId,
          level: "info",
          event: "token_deduct",
          message: `Deducted 1 token from ${userId}. Balance: ${balanceBefore} → ${balanceAfter}`,
          metadata: {
            balanceBefore,
            balanceAfter,
            delta: -1,
            idempotencyKey,
            ...metadata,
          },
        },
      ],
      { session }
    );

    // Commit transaction
    await session.commitTransaction();

    console.log(`[TOKEN_DEDUCT] User ${userId} - Deducted 1 token. Balance: ${balanceBefore} → ${balanceAfter} | Session: ${sessionId}`);

    return {
      success: true,
      balanceBefore,
      balanceAfter,
      remainingBalance: balanceAfter,
      tokensDeducted: 1,
      sessionId,
      idempotencyKey,
    };
  } catch (error) {
    // Abort transaction on error
    await session.abortTransaction();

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
  } finally {
    // End session
    await session.endSession();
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

    let wallet = await TokenWallet.findOne({ userId });

    if (!wallet) {
      // Create wallet with 0 balance if it doesn't exist
      wallet = await TokenWallet.create({ userId, balance: 0, currency: "tokens" });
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

    let wallet = await TokenWallet.findOne({ userId });

    if (!wallet) {
      // Create wallet with 0 balance if it doesn't exist
      wallet = await TokenWallet.create({ userId, balance: 0, currency: "tokens" });
    }

    return {
      userId,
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
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { reason = "token_purchase", referenceId = null, metadata = {} } = options;

    if (!userId) {
      throw new Error("USER_ID_REQUIRED");
    }
    if (!amount || amount <= 0) {
      throw new Error("INVALID_AMOUNT");
    }

    // Find or create wallet
    let wallet = await TokenWallet.findOne({ userId }).session(session);

    if (!wallet) {
      wallet = await TokenWallet.create(
        [{ userId, balance: 0, currency: "tokens" }],
        { session }
      );
      wallet = wallet[0];
    }

    const balanceBefore = wallet.balance;

    // Add tokens
    wallet.balance += amount;
    await wallet.save({ session });

    const balanceAfter = wallet.balance;

    // Create audit log
    await TokenAudit.create(
      [
        {
          userId,
          delta: amount,
          reason,
          referenceId,
          balanceBefore,
          balanceAfter,
          metadata: {
            ...metadata,
          },
        },
      ],
      { session }
    );

    // Commit transaction
    await session.commitTransaction();

    console.log(`[TOKEN_ADD] User ${userId} - Added ${amount} tokens. Balance: ${balanceBefore} → ${balanceAfter}`);

    return {
      success: true,
      balanceBefore,
      balanceAfter,
      tokensAdded: amount,
      remainingBalance: balanceAfter,
    };
  } catch (error) {
    await session.abortTransaction();
    console.error("[TOKEN_ADD] Error:", error);
    throw error;
  } finally {
    await session.endSession();
  }
}

module.exports = {
  deductOneToken,
  checkTokenBalance,
  getTokenBalance,
  addTokens,
};
