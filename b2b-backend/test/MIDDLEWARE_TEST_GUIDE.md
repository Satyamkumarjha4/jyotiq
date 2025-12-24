# Middleware Testing Guide

## Overview
This guide explains how to test that all middlewares work correctly when creating a session.

## Middleware Chain for Session Creation

When you create a session via `POST /api/new/session/create`, the following middlewares are executed in order:

1. **Security Middleware** (`middleware/security.js`)
   - Applies Helmet security headers
   - Enables compression
   - ✅ **Test**: Check response headers for security headers

2. **Logger Middleware** (`middleware/logger.js`)
   - Logs all requests with timestamp, method, URL, IP
   - Logs response status and duration
   - ✅ **Test**: Check server console for request logs

3. **Authentication Middleware** (`middleware/g_middleware.js` - `g_authenticate`)
   - Verifies JWT token
   - Extracts user from token
   - Supports both MongoDB and Prisma user systems
   - ✅ **Test**: Request without token should return 401
   - ✅ **Test**: Request with invalid token should return 401
   - ✅ **Test**: Request with valid token should proceed

4. **Controller Validation** (`controllers/S_sessionController.js`)
   - Validates userId and category
   - ✅ **Test**: Missing userId should return 400
   - ✅ **Test**: Missing category should return 400

5. **Error Handler Middleware** (`middleware/errorHandle.js`)
   - Catches all errors
   - Returns proper error responses
   - ✅ **Test**: Invalid requests should return structured error responses

## Running the Tests

### Prerequisites

1. **Start the server:**
   ```bash
   npm run dev
   ```

2. **Get a JWT token:**
   ```bash
   # Login through auth endpoint
   curl -X POST http://localhost:3000/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email": "user@example.com", "password": "password"}'
   ```

3. **Set environment variables:**
   ```bash
   export TEST_JWT_TOKEN="your_jwt_token_here"
   export TEST_USER_ID="1"  # Valid user ID from your database
   ```

### Run Middleware Tests

```bash
npm run test:middleware
```

Or directly:
```bash
node test/middlewareTest.js
```

## Test Cases

### ✅ Test 1: Server Health
- **Endpoint**: `GET /health`
- **Expected**: 200 OK
- **Verifies**: Server is running

### ✅ Test 2: Authentication - No Token
- **Endpoint**: `POST /api/new/session/create`
- **Headers**: None
- **Expected**: 401 Unauthorized
- **Verifies**: `g_authenticate` middleware rejects requests without token

### ✅ Test 3: Authentication - Invalid Token
- **Endpoint**: `POST /api/new/session/create`
- **Headers**: `Authorization: Bearer invalid_token`
- **Expected**: 401 Unauthorized
- **Verifies**: `g_authenticate` middleware rejects invalid tokens

### ✅ Test 4: Validation - Missing Fields
- **Endpoint**: `POST /api/new/session/create`
- **Headers**: `Authorization: Bearer <valid_token>`
- **Body**: `{ category: "marriage" }` (missing userId)
- **Expected**: 400 Bad Request
- **Verifies**: Controller validation works

### ✅ Test 5: Complete Flow - Valid Request
- **Endpoint**: `POST /api/new/session/create`
- **Headers**: `Authorization: Bearer <valid_token>`
- **Body**: `{ userId: "1", category: "marriage", title: "Test" }`
- **Expected**: 200 OK with session data
- **Verifies**: All middlewares pass, session created successfully

### ✅ Test 6: Logger Middleware
- **Verifies**: Request/response logging in server console
- **Check**: Server logs should show request details

### ✅ Test 7: Error Handler
- **Verifies**: Proper error response structure
- **Check**: Errors return structured JSON with error and message fields

## Manual Testing with cURL

### 1. Test without token (should fail)
```bash
curl -X POST http://localhost:3000/api/new/session/create \
  -H "Content-Type: application/json" \
  -d '{"userId": "1", "category": "marriage"}'
```
**Expected**: `401 Unauthorized`

### 2. Test with invalid token (should fail)
```bash
curl -X POST http://localhost:3000/api/new/session/create \
  -H "Authorization: Bearer invalid_token" \
  -H "Content-Type: application/json" \
  -d '{"userId": "1", "category": "marriage"}'
```
**Expected**: `401 Unauthorized`

### 3. Test with valid token (should succeed)
```bash
curl -X POST http://localhost:3000/api/new/session/create \
  -H "Authorization: Bearer YOUR_VALID_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "1",
    "category": "marriage",
    "title": "Test Session"
  }'
```
**Expected**: `200 OK` with session data

### 4. Test missing fields (should fail validation)
```bash
curl -X POST http://localhost:3000/api/new/session/create \
  -H "Authorization: Bearer YOUR_VALID_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"category": "marriage"}'
```
**Expected**: `400 Bad Request` with validation error

## Expected Middleware Behavior

### ✅ Security Middleware
- Response headers should include security headers (X-Content-Type-Options, etc.)
- Response should be compressed (if content is large enough)

### ✅ Logger Middleware
- Server console should show:
  ```
  [2024-01-01T00:00:00.000Z] POST /api/new/session/create - IP: ::1
  🟢 [2024-01-01T00:00:00.100Z] POST /api/new/session/create - Status: 200 - Duration: 100ms
  ```

### ✅ Authentication Middleware
- Without token: Returns 401 immediately
- Invalid token: Returns 401 with error message
- Valid token: Attaches user to `req.user` and continues

### ✅ Error Handler
- All errors return structured JSON:
  ```json
  {
    "success": false,
    "error": "ERROR_TYPE",
    "message": "Human-readable error message"
  }
  ```

## Troubleshooting

### Issue: "Server is not running"
**Solution**: Start the server with `npm run dev`

### Issue: "Authentication failed"
**Solution**: 
- Verify JWT token is valid and not expired
- Check `JWT_SECRET_KEY` matches the one used to sign the token
- Ensure user exists in database

### Issue: "User not found"
**Solution**:
- Verify user exists in Astroraag database (sso_login table)
- Check TEST_USER_ID matches a valid user ID

### Issue: "Validation error"
**Solution**:
- Ensure both `userId` and `category` are provided
- Check category is valid (marriage, career, health, etc.)

## Success Criteria

All middlewares are working correctly if:
- ✅ Requests without token are rejected (401)
- ✅ Requests with invalid token are rejected (401)
- ✅ Requests with missing fields are rejected (400)
- ✅ Valid requests create sessions successfully (200)
- ✅ Server logs show request/response details
- ✅ Error responses have proper structure
- ✅ Security headers are present in responses


