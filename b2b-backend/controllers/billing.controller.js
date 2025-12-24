// controllers/billing.controller.js
const billingService = require('../services/billing.service');

exports.buyTokens = async (req, res) => {
  try {
    const { tokens } = req.body;
    const result = await billingService.buyTokens(req.user.id, tokens);
    res.json({ success: true, ...result });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
};
