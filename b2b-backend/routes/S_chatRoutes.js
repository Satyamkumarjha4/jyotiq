// src/routes/chat.routes.js
const express = require("express");
const router = express.Router();
const chatController = require("../controllers/S_chatController");
const checkBalance = require("../middleware/checkBalance");
const g_authenticate=require("../middleware/g_middleware")

router.get("/:sessionId/messages",g_authenticate, chatController.getMessages);
router.post("/:sessionId/message",g_authenticate, checkBalance, chatController.sendMessage);

module.exports = router;
