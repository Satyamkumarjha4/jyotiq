/**
 * Generate Test JWT Token
 * Creates a JWT token for testing purposes
 * 
 * Usage:
 *   node test/generateTestToken.js [userId]
 */

require('dotenv').config();
const jwt = require('jsonwebtoken');

// Get JWT secret from environment or use the provided one
const JWT_SECRET = process.env.JWT_SECRET_KEY || 
                   process.env.JWT_SECRET || 
                   'django-insecure-=cldztbc4jg&xl0!x673!*v2_=p$$eu)=7*f#d0#zs$44xx-h^';

// Get user ID from command line argument or default to '1'
const userId = process.argv[2] || process.env.TEST_USER_ID || '1';

// Create token payload
const payload = {
  id: userId,
  userId: userId,
  user_id: userId,
  iat: Math.floor(Date.now() / 1000), // Issued at
  exp: Math.floor(Date.now() / 1000) + (60 * 60 * 24) // Expires in 24 hours
};

try {
  // Generate token
  const token = jwt.sign(payload, JWT_SECRET);
  
  console.log('\n✅ Test JWT Token Generated\n');
  console.log('='.repeat(50));
  console.log(`User ID: ${userId}`);
  console.log(`Token: ${token}`);
  console.log('='.repeat(50));
  console.log('\n📋 To use this token in tests:');
  console.log(`export TEST_JWT_TOKEN="${token}"`);
  console.log(`npm run test:middleware`);
  console.log('\n📋 Or add to your .env file:');
  console.log(`TEST_JWT_TOKEN=${token}`);
  console.log(`TEST_USER_ID=${userId}`);
  console.log('\n');
  
  // Also output as JSON for easy copying
  console.log('JSON format:');
  console.log(JSON.stringify({ token, userId }, null, 2));
  
} catch (error) {
  console.error('❌ Error generating token:', error.message);
  process.exit(1);
}


