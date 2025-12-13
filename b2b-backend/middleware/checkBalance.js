// src/middlewares/checkBalance.js
const TokenWallet = require("../models/S_TokenWallet");

const COST_PER_MESSAGE = 1; // fixed cost per message

/**
 * Middleware to check user's token balance before processing request
 * Auto-creates wallet if it doesn't exist
 */
module.exports = async function checkBalance(req, res, next) {
  try {
    // Get userId from body or params
    const userId = req.body?.userId || req.params?.userId || req.user?._id?.toString();

    if (!userId) {
      return res.status(400).json({ 
        success: false,
        error: "USER_ID_REQUIRED",
        message: "userId is required in request body, params, or authentication"
      });
    }

    // Find or create wallet
    let wallet = await TokenWallet.findOne({ userId });

    if (!wallet) {
      // Auto-create wallet with 0 balance if it doesn't exist
      wallet = await TokenWallet.create({ 
        userId, 
        balance: 0,
        currency: "tokens"
      });
      console.log(`[CHECK_BALANCE] Created new wallet for user ${userId}`);
    }

    // Check if user has sufficient balance
    if (wallet.balance < COST_PER_MESSAGE) {
      return res.status(402).json({
        success: false,
        error: "INSUFFICIENT_TOKENS",
        message: "You need more tokens to continue.",
        required: COST_PER_MESSAGE,
        currentBalance: wallet.balance,
        canProceed: false,
      });
    }

    // Attach wallet to request so controller can reuse it
    req.wallet = wallet;
    req.tokenBalance = wallet.balance;
    next();
  } catch (err) {
    console.error("[CHECK_BALANCE] Error:", err);
    next(err);
  }
};
