const TokenWallet = require("../models/S_TokenWallet");
const TokenAudit = require("../models/S_TokenAudit");
const OperationLog = require("../models/S_OperationLog");

async function deductOneToken(userId, sessionId) {
  let wallet = await TokenWallet.findOne({ userId });

  if (!wallet) {
    wallet = await TokenWallet.create({ userId, balance: 0 });
  }

  if (wallet.balance < 1) {
    throw new Error("INSUFFICIENT_TOKENS");
  }

  // deduct
  wallet.balance -= 1;
  await wallet.save();

  // log audit
  await TokenAudit.create({
    userId,
    delta: -1,
    reason: "message_usage",
    referenceId: sessionId,
    balanceAfter: wallet.balance
  });

  await OperationLog.create({
    sessionId,
    userId,
    level: "info",
    event: "token_deduct",
    message: `Deducted 1 token from ${userId}. Remaining ${wallet.balance}`
  });

  return wallet.balance;
}

module.exports = { deductOneToken };
