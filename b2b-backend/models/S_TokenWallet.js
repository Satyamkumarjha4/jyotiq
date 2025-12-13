// models/TokenWallet.js
const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const TokenWalletSchema = new Schema({
  userId: { type: String, required: true, unique: true, index: true },
  balance: { type: Number, required: true, default: 0 },
  currency: { type: String, default: "tokens" },
}, { timestamps: true });

module.exports = mongoose.models.TokenWallet || mongoose.model("TokenWallet", TokenWalletSchema);
