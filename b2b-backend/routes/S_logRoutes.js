// src/routes/log.routes.js
const express = require("express");
const router = express.Router();
const logController = require("../controllers/S_logController");
const {g_authenticate} = require("../middleware/g_authenticate");

router.post("/create",g_authenticate,logController.createLog);
router.get("/:sessionId",g_authenticate, logController.getLogs);

module.exports = router;
