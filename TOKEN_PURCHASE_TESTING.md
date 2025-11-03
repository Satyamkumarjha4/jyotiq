# Token Purchase Integration Test Guide

## Prerequisites
1. Backend server running on port 5000
2. MongoDB connected and running
3. Frontend running on port 5173 (or configured port)
4. User account created and logged in

## Test Scenarios

### 1. Package Loading Test
**Objective**: Verify packages load from backend

**Steps**:
1. Navigate to `/token-purchase` page
2. Check browser console for API call: `GET /api/chat/tokens/packages`
3. Verify packages are displayed on the page
4. Check that package details match database records

**Expected Result**:
- Packages should load from MongoDB
- Package cards display with correct prices, tokens, and features
- No errors in console

---

### 2. Token Balance Display Test
**Objective**: Verify token balance loads from backend

**Steps**:
1. Open browser DevTools > Network tab
2. Navigate to token purchase page
3. Look for API call: `GET /api/chat/tokens/balance`
4. Verify response contains `freeTokensRemaining` and `paidTokensRemaining`

**Expected Result**:
- Token balance displayed matches database
- Free and paid tokens shown separately
- Balance updates across page refreshes

**Sample Response**:
```json
{
  "success": true,
  "balance": {
    "freeTokensRemaining": 10,
    "paidTokensRemaining": 0,
    "totalAvailable": 10,
    "hasTokens": true
  }
}
```

---

### 3. Mock Payment Test
**Objective**: Test mock payment flow (no real payment)

**Steps**:
1. Select any token package
2. Click "Purchase Now"
3. Select payment method: "Demo Payment (For Testing)"
4. Click "Pay" button
5. Wait for processing (2 seconds)

**Expected Result**:
- API call made to `POST /api/chat/tokens/purchase` with:
  ```json
  {
    "packageId": "starter",
    "paymentMethod": "mock"
  }
  ```
- Success notification displayed
- Token balance updated immediately
- Transaction appears in history table
- Database updated with:
  - New TokenTransaction record
  - Updated TokenBalance record

**Verification Queries** (MongoDB):
```javascript
// Check TokenBalance
db.tokenbalances.findOne({ userId: ObjectId("USER_ID") })

// Check latest transaction
db.tokentransactions.findOne({ userId: ObjectId("USER_ID") }).sort({ createdAt: -1 })
```

---

### 4. Transaction History Test
**Objective**: Verify transaction history loads from backend

**Steps**:
1. After making a purchase, scroll to "Transaction History" section
2. Check browser Network tab for: `GET /api/chat/tokens/history?page=1&limit=10`
3. Verify transaction appears in table

**Expected Result**:
- Recent purchase shows in history
- Correct details: date, package name, tokens, amount, status
- Click refresh icon reloads from API

**Sample Response**:
```json
{
  "success": true,
  "transactions": [
    {
      "_id": "...",
      "type": "purchase",
      "amount": 12,
      "description": "Purchased Starter Pack - 12 tokens",
      "status": "completed",
      "createdAt": "2025-10-06T...",
      "metadata": {
        "packageId": { "name": "Starter Pack" },
        "orderId": "order_..."
      }
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 1,
    "totalCount": 1
  }
}
```

---

### 5. Razorpay Integration Test (Optional)
**Objective**: Test real payment gateway

**Prerequisites**:
- Razorpay test credentials configured
- VITE_RAZORPAY_KEY_ID set in frontend .env
- RAZORPAY_KEY_SECRET set in backend .env

**Steps**:
1. Select token package
2. Choose "Razorpay" payment method
3. Click "Pay" button
4. Razorpay modal opens
5. Use test card: `4111 1111 1111 1111`
6. Complete test payment

**Expected Flow**:
1. `POST /api/chat/tokens/create-order` → Creates Razorpay order
2. Razorpay modal opens with order details
3. After payment: `POST /api/chat/tokens/purchase` with:
   ```json
   {
     "packageId": "...",
     "paymentMethod": "razorpay",
     "razorpay_payment_id": "pay_...",
     "razorpay_order_id": "order_...",
     "razorpay_signature": "..."
   }
   ```
4. Backend verifies signature
5. Tokens added to database
6. Success notification

---

### 6. Multi-Device Sync Test
**Objective**: Verify tokens sync across devices/browsers

**Steps**:
1. Login on Browser A
2. Note current token balance
3. Purchase tokens on Browser A
4. Open same account on Browser B
5. Refresh token balance on Browser B

**Expected Result**:
- Token balance in Browser B updates to match Browser A
- Transaction history shows on both browsers
- No discrepancy between localStorage and database

---

### 7. Token Consumption Test
**Objective**: Verify tokens deduct properly when used

**Steps**:
1. Note current token balance
2. Go to Chat page
3. Send a message to AI agent
4. Return to Token Purchase page
5. Check token balance

**Expected Result**:
- Balance decreased by 1 token
- Transaction history shows "usage" type transaction
- TokenTransaction record created with type: "usage"

---

### 8. Error Handling Test
**Objective**: Test error scenarios

**Test Cases**:

#### a) Network Failure
- Disconnect internet
- Try to purchase package
- Should show error message
- Should not update balance

#### b) Invalid Package
- Manually call API with invalid packageId
- Should return 404 error
- Should not create transaction

#### c) Payment Failure (Razorpay)
- Start payment but close modal
- Should not add tokens
- Should not create transaction

#### d) Insufficient Balance
- Use all tokens in chat
- Try to send message
- Should show "no tokens" message
- Should prompt to purchase

---

## Debugging Tips

### Check Backend Logs
```bash
# Watch backend logs for API calls
tail -f logs/server.log

# Look for:
# [TOKEN_SERVICE] Purchasing token package: starter
# [TOKEN_SERVICE] Added 12 tokens for user ...
```

### Check MongoDB
```javascript
// Connect to MongoDB
mongo

// Use your database
use your_db_name

// Check user token balance
db.tokenbalances.findOne({ userId: ObjectId("USER_ID") })

// Check transactions
db.tokentransactions.find({ userId: ObjectId("USER_ID") }).sort({ createdAt: -1 })

// Check packages
db.tokenpackages.find({ isActive: true })
```

### Check Frontend Console
```javascript
// In browser console, check token service
tokenService.getCachedTokenBalance()

// Force refresh from backend
await tokenService.fetchTokenBalance()

// Check localStorage
localStorage.getItem('user_tokens')
```

---

## Common Issues and Solutions

### Issue: Packages not loading
**Cause**: Backend route not accessible or packages not seeded
**Solution**: 
```bash
# Seed default packages
node scripts/initTokenPackages.js
```

### Issue: Token balance shows 0 after purchase
**Cause**: Frontend not refreshing from backend
**Solution**: Check that `tokenService.fetchTokenBalance()` is called after purchase

### Issue: Razorpay modal not opening
**Cause**: Razorpay script not loaded or invalid key
**Solution**: 
- Check VITE_RAZORPAY_KEY_ID in .env
- Verify Razorpay script loads in browser

### Issue: Payment verified but tokens not added
**Cause**: Backend TokenService error
**Solution**: Check backend logs for errors in `purchaseTokenPackage()`

---

## Success Criteria

All tests should pass with:
- ✅ Packages load from database
- ✅ Token balance syncs from backend
- ✅ Mock payments work correctly
- ✅ Razorpay payments process successfully
- ✅ Transaction history displays backend data
- ✅ Tokens sync across devices
- ✅ Token consumption works properly
- ✅ Error handling graceful

## Rollback Plan

If integration fails:
1. Revert to localStorage-only implementation
2. Keep backend code for future use
3. Document issues encountered
4. Plan fixes for next iteration

---

## Performance Metrics

Monitor:
- API response times (should be < 500ms)
- Token balance refresh speed
- Transaction history load time
- Payment processing time

Target: All operations complete within 2 seconds.
