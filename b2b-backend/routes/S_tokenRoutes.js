// src/routes/token.routes.js
const express = require("express");
const router = express.Router();
 const {g_authenticate} = require("../middleware/g_middleware");
const tokenController = require("../controllers/S_tokenController");

// CREDIT TOKENS
router.post("/credit",g_authenticate, tokenController.creditTokens);

// DEBIT TOKENS
router.post("/debit",g_authenticate, tokenController.debitTokens);

// GET WALLET BALANCE (by userId param)
router.get("/wallet/:userId", g_authenticate, tokenController.getWallet);

// GET CURRENT USER BALANCE (from authenticated user)
router.get("/balance", g_authenticate, tokenController.getCurrentUserBalance);

// GET WALLET AUDIT HISTORY
router.get("/audit/:userId", g_authenticate, tokenController.getTokenAudit);

module.exports = router;
