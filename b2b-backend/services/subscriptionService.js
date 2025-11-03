const crypto = require('crypto');
const Subscription = require('../models/Subscription');

class SubscriptionService {
  generateApiKey() {
    return 'ak_' + crypto.randomBytes(32).toString('hex');
  }

  generateClientId() {
    return 'cl_' + crypto.randomBytes(16).toString('hex');
  }

  async createSubscription(userId, planType) {
    const planDetails = {
      basic: { tokens: 100, duration: 30 },
      premium: { tokens: 500, duration: 90 },
      enterprise: { tokens: 2000, duration: 365 }
    };

    const plan = planDetails[planType];
    const validUntil = new Date();
    validUntil.setDate(validUntil.getDate() + plan.duration);

    const subscription = new Subscription({
      userId,
      planType,
      tokens: plan.tokens,
      apiKey: this.generateApiKey(),
      clientId: this.generateClientId(),
      validUntil
    });

    await subscription.save();
    return subscription;
  }

  async validateApiKey(apiKey) {
    const subscription = await Subscription.findOne({ 
      apiKey,
      isActive: true,
      validUntil: { $gt: new Date() }
    });

    return subscription;
  }
}

module.exports = new SubscriptionService();