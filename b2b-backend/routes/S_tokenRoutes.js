// src/routes/token.routes.js
const express = require("express");
const router = express.Router();
const {g_authenticate} = require("../middleware/g_authenticate");
const tokenController = require("../controllers/S_tokenController");

// CREDIT TOKENS
router.post("/credit",g_authenticate, tokenController.creditTokens);

// DEBIT TOKENS
router.post("/debit",g_authenticate, tokenController.debitTokens);

// GET WALLET BALANCE
router.get("/wallet/:userId",g_authenticate, tokenController.getWallet);

// GET WALLET AUDIT HISTORY
router.get("/audit/:userId",g_authenticate, tokenController.getTokenAudit);

module.exports = router;
