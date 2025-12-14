// models/TokenWallet.js
const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const TokenWalletSchema = new Schema({
  userId: { type: String, required: true, unique: true, index: true },
  balance: { 
    type: Number, 
    required: true, 
    default: 0,
    min: 0,
    validate: {
      validator: Number.isInteger,
      message: "balance must be an integer"
    }
  },
  currency: { type: String, default: "tokens" },
  /**
   * Recent idempotency keys for deductions.
   * Used to prevent double-charging in a single atomic update, even without Mongo transactions.
   */
  recentDeductionKeys: {
    type: [String],
    default: [],
    index: true
  }
}, { timestamps: true });

module.exports = mongoose.models.TokenWallet || mongoose.model("TokenWallet", TokenWalletSchema);
