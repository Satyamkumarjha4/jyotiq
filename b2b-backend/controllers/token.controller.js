// controllers/token.controller.js
const tokenService = require('../services/token.service');

exports.getBalance = async (req, res) => {
  try {
    const balance = await tokenService.getBalance(req.user.id);
    res.json({ success: true, balance });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
};

exports.useTokens = async (req, res) => {
  try {
    const { amount = 1 } = req.body;
    const balance = await tokenService.debit(req.user.id, amount);
    res.json({ success: true, balance });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
};
