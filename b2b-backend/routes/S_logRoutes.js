// src/routes/log.routes.js
const express = require("express");
const router = express.Router();
const logController = require("../controllers/S_logController");

router.post("/create", logController.createLog);
router.get("/:sessionId", logController.getLogs);

module.exports = router;
