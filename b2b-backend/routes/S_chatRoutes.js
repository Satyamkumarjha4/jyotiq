// src/routes/chat.routes.js
const express = require("express");
const router = express.Router();
const chatController = require("../controllers/S_chatController");
const checkBalance = require("../middleware/checkBalance");

router.get("/:sessionId/messages", chatController.getMessages);
router.post("/:sessionId/message", checkBalance, chatController.sendMessage);

module.exports = router;
