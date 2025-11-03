// test/simpleChatTest.js - Basic test for simple chat integration
const ThinkingProcess = require('../models/ThinkingProcess');

// Test the AstrologyService methods
async function testAstrologyService() {
  console.log('Testing AstrologyService...');
  
  // Test getUserLocation
  const location = await ThinkingProcess.AstrologyService.getUserLocation();
  console.log('Default location:', location);
  
  // Note: The following tests require valid API tokens and user IDs
  // Uncomment and provide valid values to test actual API calls
  
  /*
  const testUserId = 'your_test_user_id';
  const testToken = 'your_test_token';
  
  try {
    const birthChart = await ThinkingProcess.AstrologyService.getBirthChart(testUserId, 'english', testToken);
    console.log('Birth chart result:', birthChart.success ? 'Success' : 'Failed');
    
    const dasha = await ThinkingProcess.AstrologyService.getDashaData(testUserId, 'english', testToken);
    console.log('Dasha data result:', dasha.success ? 'Success' : 'Failed');
  } catch (error) {
    console.error('API test error:', error.message);
  }
  */
}

// Test the ChatService methods
async function testChatService() {
  console.log('Testing ChatService...');
  
  const testMessage = "What does my birth chart say about my career?";
  const testUserId = "test_user_123";
  const testAgentType = "career";
  const testToken = "test_token";
  
  // Test fetchRelevantAstrologyData
  try {
    const astrologyData = await ThinkingProcess.ChatService.fetchRelevantAstrologyData(
      testUserId, 
      testAgentType, 
      testToken
    );
    console.log('Astrology data fetch completed. Keys:', Object.keys(astrologyData));
  } catch (error) {
    console.error('Astrology data fetch error:', error.message);
  }
  
  // Test generateResponse
  try {
    const mockAstrologyData = {
      birthChart: { ascendant: { sign: 'Aries' } },
      dasha: { currentPeriod: 'Jupiter' }
    };
    
    const response = await ThinkingProcess.ChatService.generateResponse(
      testMessage, 
      mockAstrologyData, 
      testAgentType
    );
    console.log('Generated response length:', response.length);
    console.log('Response preview:', response.substring(0, 100) + '...');
  } catch (error) {
    console.error('Response generation error:', error.message);
  }
}

// Test the streaming functionality
async function testStreamingService() {
  console.log('Testing StreamingService...');
  
  const testMessage = "When will I get married?";
  const testUserId = "test_user_123";
  const testAgentType = "marriage";
  const testToken = "test_token";
  
  try {
    const stream = ThinkingProcess.ChatService.processMessageStream(
      testMessage,
      testUserId,
      testAgentType,
      testToken
    );
    
    let chunkCount = 0;
    for await (const chunk of stream) {
      chunkCount++;
      console.log(`Chunk ${chunkCount}:`, chunk.type, chunk.content?.substring(0, 50));
      
      // Limit test output
      if (chunkCount >= 5) {
        console.log('Stream test completed (limited to 5 chunks)');
        break;
      }
    }
  } catch (error) {
    console.error('Streaming test error:', error.message);
  }
}

// Run all tests
async function runTests() {
  console.log('=== Simple Chat Integration Tests ===\n');
  
  try {
    await testAstrologyService();
    console.log('\n');
    
    await testChatService();
    console.log('\n');
    
    await testStreamingService();
    console.log('\n');
    
    console.log('=== All tests completed ===');
  } catch (error) {
    console.error('Test suite error:', error);
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  runTests();
}

module.exports = {
  testAstrologyService,
  testChatService,
  testStreamingService,
  runTests
};
