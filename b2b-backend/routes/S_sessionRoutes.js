// src/routes/session.routes.js
const express = require("express");
const router = express.Router();
const sessionsController = require("../controllers/S_sessionController");
// const g_authenticate=require("../middleware/g_middleware")
// CREATE NEW SESSION
router.post("/create", sessionsController.createSession);

// LIST ALL SESSIONS OF USER
router.get("/:userId", sessionsController.listSessions);

// DELETE SESSION
router.delete("/:sessionId", sessionsController.deleteSession);

module.exports = router;
