// src/controllers/logs.controller.js
const OperationLog = require("../models/S_OperationLog");

module.exports = {
  OperationLogModel: OperationLog,

  async createLog(req, res, next) {
    try {
      const { sessionId, level = "info", event, message, meta } = req.body;
      const doc = await OperationLog.create({ sessionId, level, event, message, meta });
      return res.json({ success: true, log: doc });
    } catch (err) {
      next(err);
    }
  },

  async getLogs(req, res, next) {
    try {
      const { sessionId } = req.params;
      const limit = parseInt(req.query.limit || "100", 10);
      if (!sessionId) return res.status(400).json({ error: "sessionId required" });
      const logs = await OperationLog.find({ sessionId }).sort({ createdAt: -1 }).limit(limit);
      return res.json({ logs });
    } catch (err) {
      next(err);
    }
  },
};
