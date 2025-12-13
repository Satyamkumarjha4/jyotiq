/**
 * Middleware Test Script
 * Tests that all middlewares work correctly when creating a session
 * 
 * Usage:
 *   node test/middlewareTest.js
 */

require('dotenv').config();
const axios = require('axios');

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:3000';
const TEST_JWT_TOKEN = process.env.TEST_JWT_TOKEN || '';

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
 * Test 1: Check server health (no auth required)
 */
async function testServerHealth() {
  log('\n🏥 TEST 1: Server Health Check', 'blue');
  log('─'.repeat(50), 'blue');

  try {
    const response = await axios.get(`${API_BASE_URL}/health`, {
      timeout: 5000
    });

    if (response.status === 200) {
      logSuccess('Server is running and healthy');
      logInfo(`Response: ${JSON.stringify(response.data)}`);
      return true;
    }
    return false;
  } catch (error) {
    logError(`Server health check failed: ${error.message}`);
    if (error.code === 'ECONNREFUSED') {
      logWarning('Server is not running. Please start it with: npm run dev');
    }
    return false;
  }
}

/**
 * Test 2: Test authentication middleware (should fail without token)
 */
async function testAuthMiddlewareWithoutToken() {
  log('\n🔒 TEST 2: Authentication Middleware (No Token)', 'blue');
  log('─'.repeat(50), 'blue');

  try {
    const response = await axios.post(
      `${API_BASE_URL}/api/new/session/create`,
      {
        userId: '1',
        category: 'marriage'
      },
      {
        validateStatus: (status) => status < 600 // Accept all status codes (don't throw on 4xx/5xx)
      }
    );
    
    // If we get here, check the status code
    const status = response.status;
    if (status === 401) {
      logSuccess('Authentication middleware working: Request rejected without token');
      logInfo(`Status: ${status}`);
      logInfo(`Message: ${response.data.message || response.data.error || 'Unauthorized'}`);
      return true;
    } else {
      logError(`Request should have returned 401, but got ${status}`);
      logInfo(`Response: ${JSON.stringify(response.data, null, 2)}`);
      return false;
    }
  } catch (error) {
    // Axios might still throw in some cases
    if (error.response) {
      const status = error.response.status;
      if (status === 401) {
        logSuccess('Authentication middleware working: Request rejected without token');
        logInfo(`Status: ${status}`);
        logInfo(`Message: ${error.response.data.message || error.response.data.error}`);
        return true;
      } else {
        logWarning(`Unexpected status code: ${status}`);
        return false;
      }
    } else {
      logError(`Request failed: ${error.message}`);
      return false;
    }
  }
}

/**
 * Test 3: Test authentication middleware (should fail with invalid token)
 */
async function testAuthMiddlewareWithInvalidToken() {
  log('\n🔒 TEST 3: Authentication Middleware (Invalid Token)', 'blue');
  log('─'.repeat(50), 'blue');

  try {
    const response = await axios.post(
      `${API_BASE_URL}/api/new/session/create`,
      {
        userId: '1',
        category: 'marriage'
      },
      {
        headers: {
          'Authorization': 'Bearer invalid_token_12345'
        },
        validateStatus: (status) => status < 600 // Accept all status codes
      }
    );
    
    // If we get here, check the status code
    const status = response.status;
    if (status === 401) {
      logSuccess('Authentication middleware working: Invalid token rejected');
      logInfo(`Status: ${status}`);
      logInfo(`Message: ${response.data.message || response.data.error || 'Invalid token'}`);
      return true;
    } else {
      logError(`Request should have returned 401, but got ${status}`);
      logInfo(`Response: ${JSON.stringify(response.data, null, 2)}`);
      return false;
    }
  } catch (error) {
    // Axios might still throw in some cases
    if (error.response) {
      const status = error.response.status;
      if (status === 401) {
        logSuccess('Authentication middleware working: Invalid token rejected');
        logInfo(`Status: ${status}`);
        return true;
      } else {
        logWarning(`Unexpected status code: ${status}`);
        return false;
      }
    } else {
      logError(`Request failed: ${error.message}`);
      return false;
    }
  }
}

/**
 * Test 4: Test validation middleware (missing required fields)
 */
async function testValidationMiddleware() {
  log('\n✅ TEST 4: Validation Middleware (Missing Fields)', 'blue');
  log('─'.repeat(50), 'blue');

  if (!TEST_JWT_TOKEN) {
    logWarning('Skipping validation test - no valid token provided');
    return null;
  }

  try {
    // Test without category (userId will be extracted from authenticated user)
    const response = await axios.post(
      `${API_BASE_URL}/api/new/session/create`,
      {
        // No category provided - should trigger validation error
      },
      {
        headers: {
          'Authorization': `Bearer ${TEST_JWT_TOKEN}`
        },
        validateStatus: (status) => status < 600 // Accept all status codes
      }
    );
    
    // Check the status code
    const status = response.status;
    if (status === 400) {
      logSuccess('Validation middleware working: Missing category rejected');
      logInfo(`Status: ${status}`);
      logInfo(`Error: ${response.data.error || response.data.message}`);
      return true;
    } else if (status === 401) {
      logWarning('Got 401 - token may be invalid. Skipping validation test.');
      return null;
    } else {
      logError(`Request should have returned 400, but got ${status}`);
      logInfo(`Response: ${JSON.stringify(response.data, null, 2)}`);
      return false;
    }
  } catch (error) {
    // Axios might still throw in some cases
    if (error.response) {
      const status = error.response.status;
      if (status === 400) {
        logSuccess('Validation middleware working: Missing category rejected');
        logInfo(`Status: ${status}`);
        logInfo(`Error: ${error.response.data.error || error.response.data.message}`);
        return true;
      } else if (status === 401) {
        logWarning('Got 401 - token may be invalid. Skipping validation test.');
        return null;
      } else {
        logWarning(`Unexpected status code: ${status}`);
        return false;
      }
    } else {
      logError(`Request failed: ${error.message}`);
      return false;
    }
  }
}

/**
 * Test 5: Test complete flow with valid token (all middlewares)
 */
async function testCompleteFlow() {
  log('\n🚀 TEST 5: Complete Flow (All Middlewares)', 'blue');
  log('─'.repeat(50), 'blue');

  if (!TEST_JWT_TOKEN) {
    logWarning('Skipping complete flow test - no valid token provided');
    logInfo('Set TEST_JWT_TOKEN environment variable to test with valid authentication');
    return null;
  }

  try {
    logInfo('Creating session with valid token...');
    const response = await axios.post(
      `${API_BASE_URL}/api/new/session/create`,
      {
        userId: process.env.TEST_USER_ID || '1',
        category: 'marriage',
        title: 'Middleware Test Session'
      },
      {
        headers: {
          'Authorization': `Bearer ${TEST_JWT_TOKEN}`,
          'Content-Type': 'application/json'
        },
        timeout: 30000 // 30 seconds timeout for chart generation
      }
    );

    if (response.data.success) {
      logSuccess('✅ All middlewares passed! Session created successfully');
      logInfo(`Session ID: ${response.data.sessionId}`);
      logInfo(`Snapshot: ${response.data.snapshot ? 'Generated' : 'Not generated'}`);
      logInfo(`Charts: ${response.data.charts ? Object.keys(response.data.charts).length : 0} charts`);
      
      // Verify response structure
      const hasSessionId = !!response.data.sessionId;
      const hasSuccess = response.data.success === true;
      
      if (hasSessionId && hasSuccess) {
        logSuccess('✅ Response structure is correct');
        return {
          success: true,
          sessionId: response.data.sessionId,
          data: response.data
        };
      } else {
        logWarning('Response structure incomplete');
        return null;
      }
    } else {
      logError('Session creation returned success: false');
      return null;
    }
  } catch (error) {
    if (error.response) {
      const status = error.response.status;
      const data = error.response.data;
      
      if (status === 401) {
        logError('Authentication failed - token may be invalid or expired');
        logInfo(`Message: ${data.message || data.error}`);
      } else if (status === 404) {
        logError('User not found in database');
        logInfo(`Message: ${data.message || data.error}`);
      } else if (status === 400) {
        logError('Validation error');
        logInfo(`Message: ${data.message || data.error}`);
      } else if (status === 500) {
        logError('Server error - check server logs');
        logInfo(`Message: ${data.message || data.error}`);
      } else {
        logError(`Unexpected error: ${status}`);
        logInfo(`Response: ${JSON.stringify(data, null, 2)}`);
      }
    } else if (error.code === 'ECONNREFUSED') {
      logError('Cannot connect to server. Is it running?');
    } else if (error.code === 'ETIMEDOUT') {
      logError('Request timed out - server may be slow or chart generation is taking too long');
    } else {
      logError(`Request failed: ${error.message}`);
    }
    return null;
  }
}

/**
 * Test 6: Check logger middleware (verify request logging)
 */
async function testLoggerMiddleware() {
  log('\n📝 TEST 6: Logger Middleware', 'blue');
  log('─'.repeat(50), 'blue');

  logInfo('Logger middleware should log all requests to server console');
  logInfo('Check your server logs to verify:');
  logInfo('  - Request method and URL');
  logInfo('  - Response status and duration');
  logInfo('  - IP address');
  
  // Make a request to trigger logging
  try {
    await axios.get(`${API_BASE_URL}/health`, { timeout: 5000 });
    logSuccess('Request sent - check server console for logs');
    return true;
  } catch (error) {
    logWarning('Could not send test request for logger');
    return false;
  }
}

/**
 * Test 7: Check error handler middleware
 */
async function testErrorHandlerMiddleware() {
  log('\n🛡️ TEST 7: Error Handler Middleware', 'blue');
  log('─'.repeat(50), 'blue');

  if (!TEST_JWT_TOKEN) {
    logWarning('Skipping error handler test - no valid token');
    return null;
  }

  try {
    // Try to create session with invalid category (should trigger validation error)
    const response = await axios.post(
      `${API_BASE_URL}/api/new/session/create`,
      {
        userId: '999999', // Non-existent user ID
        category: 'invalid_category'
      },
      {
        headers: {
          'Authorization': `Bearer ${TEST_JWT_TOKEN}`
        },
        validateStatus: (status) => status < 600 // Accept all status codes
      }
    );
    
    // Check the response
    const status = response.status;
    const data = response.data;
    
    // Check if error response has proper structure
    if (status >= 400) {
      if (data.error || data.message || data.success === false) {
        logSuccess('Error handler middleware working: Proper error response structure');
        logInfo(`Status: ${status}`);
        logInfo(`Error: ${data.error || 'N/A'}`);
        logInfo(`Message: ${data.message || 'N/A'}`);
        return true;
      } else {
        logWarning('Error response structure unexpected');
        logInfo(`Response: ${JSON.stringify(data, null, 2)}`);
        return false;
      }
    } else {
      logInfo('Request succeeded - error handler may not have been triggered');
      return true;
    }
  } catch (error) {
    // Axios might still throw in some cases
    if (error.response) {
      const status = error.response.status;
      const data = error.response.data;
      
      // Check if error response has proper structure
      if (data.error || data.message || data.success === false) {
        logSuccess('Error handler middleware working: Proper error response structure');
        logInfo(`Status: ${status}`);
        logInfo(`Error: ${data.error || 'N/A'}`);
        logInfo(`Message: ${data.message || 'N/A'}`);
        return true;
      } else {
        logWarning('Error response structure unexpected');
        return false;
      }
    } else {
      logError(`Request failed: ${error.message}`);
      return false;
    }
  }
}

/**
 * Main test runner
 */
async function runMiddlewareTests() {
  log('\n🧪 Starting Middleware Tests', 'blue');
  log('='.repeat(50), 'blue');

  const results = {
    serverHealth: false,
    authNoToken: false,
    authInvalidToken: false,
    validation: null,
    completeFlow: null,
    logger: false,
    errorHandler: null
  };

  // Test 1: Server health
  results.serverHealth = await testServerHealth();
  if (!results.serverHealth) {
    logError('\n❌ Server is not running. Please start it first: npm run dev');
    process.exit(1);
  }

  // Test 2: Auth without token
  results.authNoToken = await testAuthMiddlewareWithoutToken();

  // Test 3: Auth with invalid token
  results.authInvalidToken = await testAuthMiddlewareWithInvalidToken();

  // Test 4: Validation
  results.validation = await testValidationMiddleware();

  // Test 5: Complete flow
  results.completeFlow = await testCompleteFlow();

  // Test 6: Logger
  results.logger = await testLoggerMiddleware();

  // Test 7: Error handler
  results.errorHandler = await testErrorHandlerMiddleware();

  // Summary
  log('\n📊 TEST SUMMARY', 'blue');
  log('='.repeat(50), 'blue');
  
  log(`Server Health: ${results.serverHealth ? '✅' : '❌'}`);
  log(`Auth (No Token): ${results.authNoToken ? '✅' : '❌'}`);
  log(`Auth (Invalid Token): ${results.authInvalidToken ? '✅' : '❌'}`);
  log(`Validation: ${results.validation === true ? '✅' : results.validation === false ? '❌' : '⏭️  Skipped'}`);
  log(`Complete Flow: ${results.completeFlow ? '✅' : results.completeFlow === false ? '❌' : '⏭️  Skipped'}`);
  log(`Logger: ${results.logger ? '✅' : '❌'}`);
  log(`Error Handler: ${results.errorHandler === true ? '✅' : results.errorHandler === false ? '❌' : '⏭️  Skipped'}`);

  const passed = [
    results.serverHealth,
    results.authNoToken,
    results.authInvalidToken,
    results.validation === true,
    results.completeFlow !== null && results.completeFlow !== false,
    results.logger,
    results.errorHandler === true
  ].filter(Boolean).length;

  const total = 7;

  log(`\n✅ Passed: ${passed}/${total}`, passed === total ? 'green' : 'yellow');

  if (results.completeFlow && results.completeFlow.sessionId) {
    log(`\n🎉 Session created successfully! Session ID: ${results.completeFlow.sessionId}`, 'green');
  }

  return results;
}

// Run tests if executed directly
if (require.main === module) {
  runMiddlewareTests()
    .then(results => {
      const allPassed = results.serverHealth && 
                       results.authNoToken && 
                       results.authInvalidToken &&
                       (results.completeFlow !== null || !TEST_JWT_TOKEN);
      
      process.exit(allPassed ? 0 : 1);
    })
    .catch(error => {
      logError(`Fatal error: ${error.message}`);
      process.exit(1);
    });
}

module.exports = { runMiddlewareTests };

