// src/routes/testData.routes.js
const express = require("express");
const router = express.Router();

const testDataController = require("../controllers/S_testdata");

router.get("/get/:userId", testDataController.fetchUserKundliData);

module.exports = router;
