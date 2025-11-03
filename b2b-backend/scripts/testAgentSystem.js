// scripts/testAgentSystem.js
const mongoose = require('mongoose');
const Agent = require('../models/Agent');
const User = require('../models/User');
const Subscription = require('../models/Subscription');
const agentService = require('../services/agentService');
const subscriptionService = require('../services/subscriptionService');
require('dotenv').config();

async function testAgentSystem() {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/astrology_ai');
        console.log('Connected to MongoDB');

        // Create a test user if not exists
        let testUser = await User.findOne({ email: 'test@example.com' });
        if (!testUser) {
            testUser = await User.create({
                email: 'test@example.com',
                password: 'password123',
                name: 'Test User'
            });
            console.log('Created test user');
        }

        // Create a test subscription
        let subscription = await Subscription.findOne({ userId: testUser._id });
        if (!subscription) {
            subscription = await subscriptionService.createSubscription(testUser._id, 'basic');
            console.log('Created test subscription:', subscription.apiKey);
        }

        // Test getting available agents
        const agents = await agentService.getAvailableAgents();
        console.log('\nAvailable Agents:');
        agents.forEach(agent => {
            console.log(`- ${agent.displayName} (${agent.tokensRequired} tokens)`);
        });

        // Test getting a prediction
        const mockKundaliData = {
            birthDetails: {
                dateOfBirth: '1990-01-01',
                timeOfBirth: '12:00',
                placeOfBirth: {
                    name: 'Mumbai, India',
                    latitude: 19.0760,
                    longitude: 72.8777
                }
            },
            planets: [
                { name: 'Sun', sign: 'Capricorn', house: 10, degrees: 10 },
                { name: 'Moon', sign: 'Cancer', house: 4, degrees: 15 }
            ],
            houses: Array.from({ length: 12 }, (_, i) => ({
                number: i + 1,
                sign: ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 
                       'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'][i],
                planets: []
            })),
            aspects: []
        };

        const prediction = await agentService.getPrediction('love_relationship', mockKundaliData, subscription.apiKey);
        console.log('\nTest Prediction:');
        console.log(`Agent: ${prediction.agentName}`);
        console.log(`Tokens Used: ${prediction.tokensUsed}`);
        console.log(`Remaining Tokens: ${prediction.remainingTokens}`);
        console.log(`Prediction: ${prediction.prediction.substring(0, 200)}...`);

        process.exit(0);
    } catch (error) {
        console.error('Test failed:', error);
        process.exit(1);
    }
}

testAgentSystem();