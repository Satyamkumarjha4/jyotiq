const express = require('express');
const router = express.Router();
const subscriptionService = require('../services/subscriptionService');
const { authenticate } = require('../middleware/auth');

router.post('/create', authenticate, async (req, res) => {
  try {
    const { planType } = req.body;
    const subscription = await subscriptionService.createSubscription(req.user.id, planType);
    res.json(subscription);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.get('/validate', async (req, res) => {
  try {
    const apiKey = req.headers['x-api-key'];
    const subscription = await subscriptionService.validateApiKey(apiKey);
    
    if (subscription) {
      res.json({ valid: true, subscription });
    } else {
      res.json({ valid: false });
    }
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;