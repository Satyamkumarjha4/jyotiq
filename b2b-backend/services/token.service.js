// services/token.service.js
const TokenBalance = require('../models/TokenBalance');
const TokenTransaction = require('../models/TokenTransaction');

class TokenService {

  async getBalance(userId) {
    let balance = await TokenBalance.findOne({ userId });
    if (!balance) {
      balance = await TokenBalance.create({ userId });
    }
    return balance;
  }

  async credit(userId, amount, meta = {}) {
    const balance = await this.getBalance(userId);

    const before = balance.availableTokens;
    await balance.addTokens(amount, meta.validityDays);

    await TokenTransaction.create({
      userId,
      type: meta.type || 'purchase',
      amount,
      balance: { before, after: balance.availableTokens },
      description: meta.description || 'Token credit',
      metadata: meta
    });

    return balance;
  }

  async debit(userId, amount, meta = {}) {
    const balance = await this.getBalance(userId);

    const before = balance.availableTokens;
    const result = await balance.deductTokens(amount);

    if (!result.success) {
      throw new Error('Insufficient tokens');
    }

    await TokenTransaction.create({
      userId,
      type: meta.type || 'usage',
      amount: -amount,
      balance: { before, after: balance.availableTokens },
      description: meta.description || 'Token usage',
      metadata: meta
    });

    return balance;
  }
}

module.exports = new TokenService();
