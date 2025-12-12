// src/routes/token.routes.js
const express = require("express");
const router = express.Router();

const tokenController = require("../controllers/S_tokenController");

// CREDIT TOKENS
router.post("/credit", tokenController.creditTokens);

// DEBIT TOKENS
router.post("/debit", tokenController.debitTokens);

// GET WALLET BALANCE
router.get("/wallet/:userId", tokenController.getWallet);

// GET WALLET AUDIT HISTORY
router.get("/audit/:userId", tokenController.getTokenAudit);

module.exports = router;
