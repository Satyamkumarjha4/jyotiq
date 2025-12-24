// services/billing.service.js
const walletService = require('./wallet.service');
const tokenService = require('./token.service');

const TOKEN_RATE = 10; // ₹10 per token

class BillingService {

  async buyTokens(userId, tokens) {
    const cost = tokens * TOKEN_RATE;

    // 1️⃣ Deduct money
    await walletService.debit(userId, cost);

    try {
      // 2️⃣ Credit tokens
      const balance = await tokenService.credit(userId, tokens, {
        type: 'purchase',
        description: `Purchased ${tokens} tokens`,
        amountPaid: cost
      });

      return {
        tokensAdded: tokens,
        amountPaid: cost,
        availableTokens: balance.availableTokens
      };

    } catch (err) {
      // 🔁 Rollback wallet
      await walletService.credit(userId, cost);
      throw new Error('Token credit failed, wallet refunded');
    }
  }
}

module.exports = new BillingService();
