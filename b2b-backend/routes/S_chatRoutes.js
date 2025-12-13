const express = require("express");
const router = express.Router();

const chatController = require("../controllers/S_chatController");
// const g_authenticate = require("../middleware/g_authenticate");

// message list
router.get("/:sessionId/messages", chatController.getMessages);

// send message (STREAMING)
router.post("/:sessionId/message", chatController.sendMessage);

module.exports = router;
