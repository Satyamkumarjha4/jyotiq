// src/routes/token.routes.js
const express = require("express");
const router = express.Router();
const g_authenticate=require("../middleware/g_middleware")
const tokenController = require("../controllers/S_tokenController");

// CREDIT TOKENS
router.post("/credit", g_authenticate,tokenController.creditTokens);

// DEBIT TOKENS
router.post("/debit", tokenController.debitTokens);

// GET WALLET BALANCE
router.get("/wallet/:userId", tokenController.getWallet);

// GET WALLET AUDIT HISTORY
router.get("/audit/:userId", tokenController.getTokenAudit);

module.exports = router;
