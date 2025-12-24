// models/TokenWallet.js
const mongoose = require("mongoose");

const TokenWalletSchema = new mongoose.Schema({
  userId: {
    type: String, // sso_login.id
    required: true,
    unique: true,
    index: true
  },

  balance: {
    type: Number,
    default: 20, // 👈 lifetime free tokens
    min: 0
  },

  freeGranted: {
    type: Boolean,
    default: true // ensures free tokens are once-only
  }

}, { timestamps: true });

module.exports = mongoose.model("TokenWallet", TokenWalletSchema);
