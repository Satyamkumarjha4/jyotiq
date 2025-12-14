/**
 * Session Creation Test Script
 * Tests the complete flow: Session creation -> Token deduction -> Message sending
 * 
 * Usage:
 *   node test/sessionTest.js
 * 
 * Environment variables required:
 *   - JWT_SECRET_KEY or JWT_SECRET
 *   - DATABASE_URL (for Prisma)
 *   - MONGODB_URI (for MongoDB)
 *   - REDIS_URL (optional, for caching)
 */

require('dotenv').config();
const axios = require('axios');

// Configuration
const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:3000';
const TEST_USER_ID = process.env.TEST_USER_ID || '1'; // Default test user ID
const TEST_JWT_TOKEN = process.env.TEST_JWT_TOKEN || ''; // You need to provide a valid JWT token

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logSuccess(message) {
  log(`✅ ${message}`, 'green');
}

function logError(message) {
  log(`❌ ${message}`, 'red');
}

function logInfo(message) {
  log(`ℹ️  ${message}`, 'cyan');
}

function logWarning(message) {
  log(`⚠️  ${message}`, 'yellow');
}

/**
 * Test 1: Create a new session
 */
async function testCreateSession() {
  log('\n📝 TEST 1: Creating Session', 'blue');
  log('─'.repeat(50), 'blue');

  try {
    const response = await axios.post(
      `${API_BASE_URL}/api/new/session/create`,
      {
        category: 'marriage', // Options: marriage, career, health, etc.
        title: 'Test Marriage Consultation'
      },
      {
        headers: {
          'Authorization': `Bearer ${TEST_JWT_TOKEN}`,
          'Content-Type': 'application/json'
        }
      }
    );

    if (response.data.success) {
      logSuccess('Session created successfully!');
      logInfo(`Session ID: ${response.data.sessionId}`);
      logInfo(`Snapshot generated: ${response.data.snapshot ? 'Yes' : 'No'}`);
      logInfo(`Charts fetched: ${response.data.charts ? Object.keys(response.data.charts).length : 0} charts`);
      return response.data;
    } else {
      logError('Session creation failed');
      return null;
    }
  } catch (error) {
    if (error.response) {
      logError(`Session creation failed: ${error.response.status} - ${error.response.data.error || error.response.data.message}`);
      logInfo(`Response: ${JSON.stringify(error.response.data, null, 2)}`);
    } else {
      logError(`Session creation failed: ${error.message}`);
    }
    return null;
  }
}

/**
 * Test 2: Get user's token balance
 */
async function testGetTokenBalance() {
  log('\n💰 TEST 2: Checking Token Balance', 'blue');
  log('─'.repeat(50), 'blue');

  try {
    const response = await axios.get(
      `${API_BASE_URL}/api/new/token/balance`,
      {
        headers: {
          'Authorization': `Bearer ${TEST_JWT_TOKEN}`,
        }
      }
    );

    if (response.data.success) {
      logSuccess('Token balance retrieved!');
      logInfo(`Balance: ${response.data.balance} tokens`);
      return response.data.balance;
    } else {
      logError('Failed to get token balance');
      return null;
    }
  } catch (error) {
    if (error.response) {
      logError(`Token balance check failed: ${error.response.status} - ${error.response.data.error || error.response.data.message}`);
    } else {
      logError(`Token balance check failed: ${error.message}`);
    }
    return null;
  }
}

/**
 * Test 3: Send a message (should deduct 1 token)
 */
async function testSendMessage(sessionId) {
  log('\n💬 TEST 3: Sending Message (Token Deduction)', 'blue');
  log('─'.repeat(50), 'blue');

  if (!sessionId) {
    logError('No session ID provided');
    return null;
  }

  try {
    const balanceBefore = await testGetTokenBalance();
    
    logInfo('Sending message...');
    const clientMessageId = `test_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    const response = await axios.post(
      `${API_BASE_URL}/api/new/chat/${sessionId}/message`,
      {
        message: 'What is my marriage compatibility?',
        clientMessageId
      },
      {
        headers: {
          'Authorization': `Bearer ${TEST_JWT_TOKEN}`,
          'Content-Type': 'application/json'
        }
      }
    );

    if (response.status === 200) {
      logSuccess('Message sent successfully!');
      
      // Wait a bit for token deduction to complete
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const balanceAfter = await testGetTokenBalance();
      
      if (balanceBefore !== null && balanceAfter !== null) {
        const tokensDeducted = balanceBefore - balanceAfter;
        if (tokensDeducted === 1) {
          logSuccess(`Token deduction correct: ${balanceBefore} → ${balanceAfter} (1 token deducted)`);
        } else {
          logWarning(`Token deduction unexpected: ${balanceBefore} → ${balanceAfter} (${tokensDeducted} tokens deducted)`);
        }
      }
      
      return response.data;
    } else {
      logError('Message sending failed');
      return null;
    }
  } catch (error) {
    if (error.response) {
      if (error.response.status === 403) {
        logError('Insufficient tokens!');
        logInfo(`Response: ${JSON.stringify(error.response.data, null, 2)}`);
      } else if (error.response.status === 402) {
        logError('Payment required - insufficient tokens');
        logInfo(`Response: ${JSON.stringify(error.response.data, null, 2)}`);
      } else {
        logError(`Message sending failed: ${error.response.status} - ${error.response.data.error || error.response.data.message}`);
        logInfo(`Response: ${JSON.stringify(error.response.data, null, 2)}`);
      }
    } else {
      logError(`Message sending failed: ${error.message}`);
    }
    return null;
  }
}

/**
 * Test 4: List user sessions
 */
async function testListSessions() {
  log('\n📋 TEST 4: Listing User Sessions', 'blue');
  log('─'.repeat(50), 'blue');

  try {
    const response = await axios.get(
      `${API_BASE_URL}/api/new/session/${TEST_USER_ID}`,
      {
        headers: {
          'Authorization': `Bearer ${TEST_JWT_TOKEN}`,
        }
      }
    );

    if (response.data.success) {
      logSuccess(`Found ${response.data.sessions.length} session(s)`);
      response.data.sessions.forEach((session, index) => {
        logInfo(`Session ${index + 1}: ${session.title || 'Untitled'} (ID: ${session._id})`);
        logInfo(`  Status: ${session.status}, Category: ${session.category || 'N/A'}`);
      });
      return response.data.sessions;
    } else {
      logError('Failed to list sessions');
      return null;
    }
  } catch (error) {
    if (error.response) {
      logError(`List sessions failed: ${error.response.status} - ${error.response.data.error || error.response.data.message}`);
    } else {
      logError(`List sessions failed: ${error.message}`);
    }
    return null;
  }
}

/**
 * Test 5: Get session messages
 */
async function testGetMessages(sessionId) {
  log('\n💬 TEST 5: Getting Session Messages', 'blue');
  log('─'.repeat(50), 'blue');

  if (!sessionId) {
    logError('No session ID provided');
    return null;
  }

  try {
    const response = await axios.get(
      `${API_BASE_URL}/api/new/chat/${sessionId}/messages`,
      {
        headers: {
          'Authorization': `Bearer ${TEST_JWT_TOKEN}`,
        }
      }
    );

    if (response.data.success) {
      logSuccess(`Found ${response.data.messages.length} message(s)`);
      response.data.messages.forEach((msg, index) => {
        logInfo(`Message ${index + 1}: [${msg.sender}] ${msg.message.substring(0, 50)}...`);
      });
      return response.data.messages;
    } else {
      logError('Failed to get messages');
      return null;
    }
  } catch (error) {
    if (error.response) {
      logError(`Get messages failed: ${error.response.status} - ${error.response.data.error || error.response.data.message}`);
    } else {
      logError(`Get messages failed: ${error.message}`);
    }
    return null;
  }
}

/**
 * Main test runner
 */
async function runTests() {
  log('\n🚀 Starting Session Creation & Token Deduction Tests', 'blue');
  log('='.repeat(50), 'blue');

  // Check if JWT token is provided
  if (!TEST_JWT_TOKEN) {
    logError('TEST_JWT_TOKEN environment variable is required!');
    logInfo('Please set TEST_JWT_TOKEN in your .env file or export it before running.');
    logInfo('You can generate a token by logging in through the auth API.');
    process.exit(1);
  }

  // Check if server is running
  try {
    await axios.get(`${API_BASE_URL}/health`);
    logSuccess('Server is running');
  } catch (error) {
    logError(`Server is not running at ${API_BASE_URL}`);
    logInfo('Please start the server first: npm run dev');
    process.exit(1);
  }

  let sessionId = null;

  try {
    // Test 1: Create session
    const sessionData = await testCreateSession();
    if (sessionData && sessionData.sessionId) {
      sessionId = sessionData.sessionId;
    } else {
      logError('Cannot continue tests without a valid session ID');
      process.exit(1);
    }

    // Test 2: Check token balance
    await testGetTokenBalance();

    // Test 3: Send message (should deduct 1 token)
    await testSendMessage(sessionId);

    // Test 4: List sessions
    await testListSessions();

    // Test 5: Get messages
    await testGetMessages(sessionId);

    log('\n✨ All Tests Completed!', 'green');
    log('='.repeat(50), 'blue');

  } catch (error) {
    logError(`Test suite failed: ${error.message}`);
    if (error.stack) {
      logInfo(`Stack: ${error.stack}`);
    }
    process.exit(1);
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  runTests().catch(error => {
    logError(`Fatal error: ${error.message}`);
    process.exit(1);
  });
}

module.exports = {
  testCreateSession,
  testGetTokenBalance,
  testSendMessage,
  testListSessions,
  testGetMessages,
  runTests
};


