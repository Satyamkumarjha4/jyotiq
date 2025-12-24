const express = require("express");
const router = express.Router();

const chatController = require("../controllers/S_chatController");
 const {g_authenticate} = require("../middleware/g_middleware");

// message list
router.get("/:sessionId/messages",g_authenticate, chatController.getMessages);

// send message (STREAMING)
router.post("/:sessionId/message",g_authenticate, chatController.sendMessage);
router.get("/test-token", (req, res) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.split(" ")[1];

  res.json({
    token
  });
});

module.exports = router;
