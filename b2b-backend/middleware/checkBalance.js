// src/middlewares/checkBalance.js
const TokenWallet = require("../models/S_TokenWallet");

const COST_PER_MESSAGE = 1; // fixed cost

module.exports = async function checkBalance(req, res, next) {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ error: "userId is required in body" });
    }

    let wallet = await TokenWallet.findOne({ userId });

    // Auto-create wallet if not found (balance = 0)
    if (!wallet) {
      wallet = await TokenWallet.create({ userId, balance: 0 });
    }

    if (wallet.balance < COST_PER_MESSAGE) {
      return res.status(402).json({
        error: "INSUFFICIENT_TOKENS",
        message: "You need more tokens to continue.",
        required: COST_PER_MESSAGE,
        currentBalance: wallet.balance,
      });
    }

    // Attach wallet to request so controller can reuse it
    req.wallet = wallet;
    next();
  } catch (err) {
    next(err);
  }
};
