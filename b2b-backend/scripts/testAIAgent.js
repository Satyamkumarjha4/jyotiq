require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/database');
const aiAgentService = require('../services/aiAgentService');
const { initGeminiApi } = require('../services/llmService');

async function testAIAgent() {
  try {
    // Initialize connections
    await connectDB();
    await initGeminiApi();
    console.log('✅ Connections initialized');

    // Test user ID (replace with actual user ID from your DB)
    const testUserId = '60d5ecb74f422b3d9c9a9b01';

    // Test user chart
    const testUserChart = {
      ascendant: 'Aries',
      planetPositions: {
        Sun: { house: '10', sign: 'Capricorn' },
        Moon: { house: '4', sign: 'Cancer' },
        Mars: { house: '1', sign: 'Aries' },
        Mercury: { house: '3', sign: 'Gemini' },
        Jupiter: { house: '9', sign: 'Sagittarius' },
        Venus: { house: '7', sign: 'Libra' },
        Saturn: { house: '6', sign: 'Virgo' },
        Rahu: { house: '11', sign: 'Aquarius' },
        Ketu: { house: '5', sign: 'Leo' }
      },
      currentDasha: 'Venus',
      currentAntardasha: 'Jupiter'
    };

    // Test scenarios
    const testScenarios = [
      {
        agentType: 'marriage',
        message: 'When will I get married?'
      },
      {
        agentType: 'career',
        message: 'What career path should I follow?'
      },
      {
        agentType: 'health',
        message: 'What health issues should I be aware of?'
      },
      {
        agentType: 'timing',
        message: 'When is the best time to start a new business?'
      }
    ];

    let sessionId = null;

    for (const scenario of testScenarios) {
      console.log(`\n\n🤖 Testing ${scenario.agentType} agent`);
      console.log(`❓ Question: "${scenario.message}"`);
      console.log('=' .repeat(50));

      try {
        const result = await aiAgentService.processUserMessage({
          userId: testUserId,
          sessionId: null, // New session for each agent type
          message: scenario.message,
          agentType: scenario.agentType,
          userChart: testUserChart
        });

        console.log(`✅ Response received`);
        console.log(`📊 Framework used: ${result.frameworkUsed || 'None'}`);
        console.log(`🎯 Confidence: ${result.confidence}`);
        console.log(`📚 Rules applied: ${result.rulesApplied}`);
        console.log(`💬 Response preview: ${result.response.substring(0, 200)}...`);
        
        sessionId = result.sessionId;
      } catch (error) {
        console.error(`❌ Error: ${error.message}`);
      }
    }

    // Test continuing a conversation
    if (sessionId) {
      console.log('\n\n🔄 Testing conversation continuation...');
      const followUpResult = await aiAgentService.processUserMessage({
        userId: testUserId,
        sessionId: sessionId,
        message: 'Can you tell me more about the timing?',
        agentType: 'marriage',
        userChart: testUserChart
      });

      console.log(`✅ Follow-up response received`);
      console.log(`💬 Response preview: ${followUpResult.response.substring(0, 200)}...`);
    }

    process.exit(0);
  } catch (error) {
    console.error('Test failed:', error);
    process.exit(1);
  }
}

testAIAgent();