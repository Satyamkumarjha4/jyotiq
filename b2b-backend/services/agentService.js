// Update your agentService.js to use mock responses for testing
// services/agentService.js (testing version)
const Agent = require('../models/Agent');
const Subscription = require('../models/Subscription');
const mockAgentService = require('./mockAgentService');

class AgentService {
    async initializeAgents() {
        // Use the seed script instead
        console.log('Agents should be initialized using the seedAgents script');
    }

    async getAvailableAgents() {
        return await Agent.find({ isActive: true });
    }

    async getPrediction(agentName, kundaliData, apiKey) {
        // Validate subscription and tokens
        const subscription = await Subscription.findOne({ apiKey, isActive: true });
        if (!subscription) {
            throw new Error('Invalid API key or inactive subscription');
        }

        const agent = await Agent.findOne({ name: agentName, isActive: true });
        if (!agent) {
            throw new Error('Agent not found or inactive');
        }

        if (subscription.tokens < agent.tokensRequired) {
            throw new Error('Insufficient tokens');
        }

        // Deduct tokens
        subscription.tokens -= agent.tokensRequired;
        await subscription.save();

        // For testing, use mock responses instead of actual LLM
        const prediction = await mockAgentService.getResponse(agentName);

        return {
            agentName: agent.displayName,
            prediction,
            tokensUsed: agent.tokensRequired,
            remainingTokens: subscription.tokens
        };
    }
}

module.exports = new AgentService();