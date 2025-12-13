// src/routes/session.routes.js
const express = require("express");
const router = express.Router();
const sessionsController = require("../controllers/S_sessionController");
const {g_authenticate} = require("../middleware/g_authenticate");
// CREATE NEW SESSION
router.post("/create",g_authenticate, sessionsController.createSession);

// LIST ALL SESSIONS OF USER
router.get("/:userId",g_authenticate, sessionsController.listSessions);

// DELETE SESSION
router.delete("/:sessionId", g_authenticate,sessionsController.deleteSession);

module.exports = router;
