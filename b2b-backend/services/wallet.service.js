// services/wallet.service.js
const prisma = require('../config/prismaClient');

class WalletService {

  async getWallet(userId) {
    const wallet = await prisma.wallet.findUnique({
      where: { SSOLoginId: Number(userId) }
    });
    if (!wallet) throw new Error('Wallet not found');
    return wallet;
  }

  async debit(userId, amount) {
    const wallet = await this.getWallet(userId);

    if (Number(wallet.wallet_balance) < amount) {
      throw new Error('Insufficient wallet balance');
    }

    return prisma.wallet.update({
      where: { SSOLoginId: Number(userId) },
      data: {
        wallet_balance: { decrement: amount }
      }
    });
  }

  async credit(userId, amount) {
    return prisma.wallet.update({
      where: { SSOLoginId: Number(userId) },
      data: {
        wallet_balance: { increment: amount }
      }
    });
  }
}

module.exports = new WalletService();
