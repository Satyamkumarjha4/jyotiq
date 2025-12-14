# Session & Token Testing Guide

## Overview
This test suite verifies the complete flow:
1. Session creation
2. Token balance checking
3. Message sending with token deduction
4. Session listing
5. Message retrieval

## Prerequisites

1. **Server must be running**
   ```bash
   npm run dev
   ```

2. **Environment Variables** (in `.env` file):
   ```env
   JWT_SECRET_KEY=your_jwt_secret
   DATABASE_URL=mysql://user:password@host:port/database
   MONGODB_URI=mongodb://localhost:27017/your_db
   REDIS_URL=redis://localhost:6379 (optional)
   TEST_USER_ID=1 (optional, defaults to 1)
   TEST_JWT_TOKEN=your_jwt_token_here
   ```

3. **Get a JWT Token**
   - Login through `/api/auth/login` endpoint
   - Copy the token from response
   - Set it as `TEST_JWT_TOKEN` in `.env` or export it:
     ```bash
     export TEST_JWT_TOKEN="your_token_here"
     ```

## Running Tests

### Option 1: Using npm script
```bash
npm run test:session
```

### Option 2: Direct execution
```bash
node test/sessionTest.js
```

### Option 3: With environment variables
```bash
TEST_JWT_TOKEN="your_token" TEST_USER_ID="1" node test/sessionTest.js
```

## Test Flow

1. **Create Session** (`POST /api/new/session/create`)
   - Creates a new chat session
   - Fetches birth details from Prisma (Astroraag DB)
   - Generates astrological charts
   - Creates MongoDB session

2. **Check Token Balance** (`GET /api/new/token/balance`)
   - Gets current user's token balance
   - Auto-creates wallet if doesn't exist

3. **Send Message** (`POST /api/new/chat/:sessionId/message`)
   - Sends a chat message
   - **Deducts 1 token automatically**
   - Verifies token deduction worked correctly

4. **List Sessions** (`GET /api/new/session/:userId`)
   - Lists all user's sessions

5. **Get Messages** (`GET /api/new/chat/:sessionId/messages`)
   - Retrieves all messages in a session

## Expected Results

✅ **Success Indicators:**
- Session created with sessionId
- Token balance retrieved
- Message sent successfully
- Token balance decreased by exactly 1
- Sessions listed correctly
- Messages retrieved

❌ **Common Issues:**

1. **"User not found"**
   - Ensure user exists in Astroraag database (sso_login table)
   - Check TEST_USER_ID matches a valid user ID

2. **"Insufficient tokens"**
   - User needs at least 1 token to send messages
   - Credit tokens using: `POST /api/new/token/credit`

3. **"Authentication failed"**
   - Check JWT token is valid and not expired
   - Ensure JWT_SECRET_KEY matches the one used to sign the token

4. **"Server not running"**
   - Start server: `npm run dev`
   - Check API_BASE_URL is correct (default: http://localhost:3000)

## Manual Testing with cURL

### 1. Create Session
```bash
curl -X POST http://localhost:3000/api/new/session/create \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "category": "marriage",
    "title": "Test Session"
  }'
```

### 2. Check Balance
```bash
curl -X GET http://localhost:3000/api/new/token/balance \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 3. Send Message
```bash
curl -X POST http://localhost:3000/api/new/chat/SESSION_ID/message \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -H "X-Idempotency-Key: client-msg-uuid-123" \
  -d '{
    "message": "What is my marriage compatibility?"
  }'
```

### 4. Credit Tokens (if needed)
```bash
curl -X POST http://localhost:3000/api/new/token/credit \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "1",
    "amount": 10,
    "reason": "test_credit"
  }'
```

## Troubleshooting

### Check Server Health
```bash
curl http://localhost:3000/health
```

### Check Database Connections
```bash
curl http://localhost:3000/connect
```

### View Logs
Check server console for detailed logs:
- `[SESSION]` - Session creation logs
- `[TOKEN_DEDUCT]` - Token deduction logs
- `[G_AUTH]` - Authentication logs

## Notes

- Token deduction happens **automatically** when sending a message
- Each message deducts **exactly 1 token**
- Token deduction is **atomic** (prevents race conditions)
- Duplicate message detection prevents double deduction
- Sessions are stored in MongoDB
- User birth details come from Prisma (Astroraag DB)


