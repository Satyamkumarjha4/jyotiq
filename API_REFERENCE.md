# Token Purchase API Reference

## Authentication
All endpoints require authentication via JWT token in the Authorization header:
```
Authorization: Bearer <local_token>
```

---

## Endpoints

### 1. Get Token Balance
**GET** `/api/chat/tokens/balance`

Returns the current user's token balance.

**Headers**:
```
Authorization: Bearer <token>
```

**Response** (200 OK):
```json
{
  "success": true,
  "balance": {
    "freeTokensRemaining": 10,
    "paidTokensRemaining": 50,
    "totalAvailable": 60,
    "hasTokens": true
  }
}
```

---

### 2. Get Available Token Packages
**GET** `/api/chat/tokens/packages`

Returns all active token packages available for purchase.

**Headers**:
```
Content-Type: application/json
```

**Response** (200 OK):
```json
{
  "success": true,
  "packages": [
    {
      "_id": "package_id",
      "code": "starter",
      "name": "Starter Pack",
      "description": "Perfect for trying out our services",
      "tokens": 10,
      "bonusTokens": 2,
      "price": 99,
      "currency": "INR",
      "features": ["10 Chat Sessions", "2 Bonus Tokens", "Basic Support"],
      "validityDays": 365,
      "popular": false,
      "isActive": true
    }
  ]
}
```

---

### 3. Create Payment Order (Razorpay)
**POST** `/api/chat/tokens/create-order`

Creates a Razorpay order for token purchase.

**Headers**:
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body**:
```json
{
  "packageId": "starter" // Can be MongoDB _id or package code
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "orderId": "order_xyz123",
  "amount": 9900, // In paise (99 INR)
  "currency": "INR",
  "package": {
    "_id": "package_id",
    "name": "Starter Pack",
    "tokens": 10,
    "bonusTokens": 2,
    "price": 99
  }
}
```

---

### 4. Purchase Token Package
**POST** `/api/chat/tokens/purchase`

Process token purchase (both mock and real payments).

**Headers**:
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body (Mock Payment)**:
```json
{
  "packageId": "starter",
  "paymentMethod": "mock"
}
```

**Request Body (Razorpay Payment)**:
```json
{
  "packageId": "starter",
  "paymentMethod": "razorpay",
  "razorpay_payment_id": "pay_xyz123",
  "razorpay_order_id": "order_xyz123",
  "razorpay_signature": "signature_hash"
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "message": "Token package purchased successfully",
  "package": {
    "name": "Starter Pack",
    "tokens": 10,
    "bonusTokens": 2
  },
  "tokenBalance": {
    "totalTokens": 62,
    "availableTokens": 62,
    "usedTokens": 0
  },
  "paymentDetails": {
    "paymentId": "pay_xyz123",
    "orderId": "order_xyz123",
    "method": "razorpay",
    "status": "success"
  }
}
```

**Error Response** (400/500):
```json
{
  "success": false,
  "error": "Package not found"
}
```

---

### 5. Get Transaction History
**GET** `/api/chat/tokens/history`

Returns user's token transaction history with pagination.

**Headers**:
```
Authorization: Bearer <token>
```

**Query Parameters**:
- `page` (optional, default: 1): Page number
- `limit` (optional, default: 20): Items per page
- `type` (optional): Filter by transaction type (purchase, usage, refund, bonus)
- `startDate` (optional): Start date (ISO format)
- `endDate` (optional): End date (ISO format)

**Example**:
```
GET /api/chat/tokens/history?page=1&limit=10&type=purchase
```

**Response** (200 OK):
```json
{
  "success": true,
  "transactions": [
    {
      "_id": "transaction_id",
      "userId": "user_id",
      "type": "purchase",
      "amount": 12,
      "balance": {
        "before": 50,
        "after": 62
      },
      "description": "Purchased Starter Pack - 12 tokens",
      "metadata": {
        "packageId": {
          "_id": "package_id",
          "name": "Starter Pack"
        },
        "paymentId": "pay_xyz123",
        "orderId": "order_xyz123"
      },
      "status": "completed",
      "createdAt": "2025-10-06T12:34:56.789Z"
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 3,
    "totalCount": 25,
    "hasNext": true,
    "hasPrevious": false
  }
}
```

---

### 6. Get API Keys
**GET** `/api/chat/api-keys`

Returns user's API keys (for programmatic access).

**Headers**:
```
Authorization: Bearer <token>
```

**Response** (200 OK):
```json
{
  "success": true,
  "apiKeys": [
    {
      "_id": "key_id",
      "name": "Production API",
      "permissions": ["chat"],
      "status": "active",
      "createdAt": "2025-10-01T10:00:00.000Z",
      "expiresAt": null,
      "metadata": {
        "lastUsedAt": "2025-10-06T12:00:00.000Z",
        "totalRequests": 150
      }
    }
  ]
}
```

---

### 7. Generate API Key
**POST** `/api/chat/api-keys/generate`

Generate a new API key for programmatic access.

**Headers**:
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body**:
```json
{
  "name": "My API Key",
  "description": "For production use",
  "permissions": ["chat"],
  "expiresIn": 365 // Days until expiry (optional)
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "message": "API key generated successfully",
  "apiKey": {
    "id": "key_id",
    "key": "sk_abcdef123456789...", // Only shown once!
    "name": "My API Key",
    "permissions": ["chat"],
    "createdAt": "2025-10-06T12:34:56.789Z"
  }
}
```

⚠️ **Important**: The API key is only returned once during creation. Store it securely!

---

### 8. Revoke API Key
**DELETE** `/api/chat/api-keys/:keyId`

Revoke an existing API key.

**Headers**:
```
Authorization: Bearer <token>
```

**Response** (200 OK):
```json
{
  "success": true,
  "message": "API key revoked successfully"
}
```

---

### 9. Get API Usage Statistics
**GET** `/api/chat/api-keys/:keyId/usage`

Get usage statistics for a specific API key.

**Headers**:
```
Authorization: Bearer <token>
```

**Query Parameters**:
- `days` (optional, default: 30): Number of days to include

**Example**:
```
GET /api/chat/api-keys/key_123/usage?days=7
```

**Response** (200 OK):
```json
{
  "success": true,
  "stats": {
    "daily": [
      {
        "_id": {
          "date": "2025-10-06",
          "endpoint": "/api/chat/message"
        },
        "count": 25,
        "avgResponseTime": 1250,
        "tokensUsed": 25
      }
    ],
    "total": {
      "totalRequests": 150,
      "totalTokensUsed": 150,
      "avgResponseTime": 1180,
      "successfulRequests": 148
    }
  }
}
```

---

## Error Codes

| Code | Description |
|------|-------------|
| 400 | Bad Request - Invalid input data |
| 401 | Unauthorized - Invalid or missing auth token |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource doesn't exist |
| 429 | Too Many Requests - Rate limit exceeded |
| 500 | Internal Server Error - Server-side error |

---

## Rate Limiting

API keys have the following default rate limits:
- **10 requests per minute**
- **100 requests per hour**
- **1000 requests per day**

When rate limit is exceeded:
```json
{
  "success": false,
  "error": "Rate limit exceeded: 10 requests per minute",
  "retryAfter": 60
}
```

---

## Webhook Events (Future)

For Razorpay payment webhooks:

**POST** `/api/webhooks/razorpay`

Razorpay will send payment status updates to this endpoint.

---

## Testing

### Mock Payment
For testing, use `paymentMethod: "mock"`:
```bash
curl -X POST http://localhost:5000/api/chat/tokens/purchase \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "packageId": "starter",
    "paymentMethod": "mock"
  }'
```

### Razorpay Test Cards
For Razorpay testing in test mode:
- **Success**: 4111 1111 1111 1111
- **Failure**: 4000 0000 0000 0002
- Any future date for expiry
- Any 3-digit CVV

---

## Integration Example (JavaScript)

```javascript
// Initialize token service
import { tokenService } from './services/tokenService';
import { authService } from './services/authService';

// Get token balance
const balance = await tokenService.fetchTokenBalance();
console.log(`You have ${balance.balance} tokens`);

// Purchase tokens (mock payment)
const result = await fetch('/api/chat/tokens/purchase', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${authService.getTokens().local}`
  },
  body: JSON.stringify({
    packageId: 'starter',
    paymentMethod: 'mock'
  })
});

const data = await result.json();
if (data.success) {
  // Refresh balance
  await tokenService.fetchTokenBalance();
  console.log('Tokens purchased successfully!');
}

// Get transaction history
const history = await fetch('/api/chat/tokens/history?page=1&limit=10', {
  headers: {
    'Authorization': `Bearer ${authService.getTokens().local}`
  }
});

const historyData = await history.json();
console.log(`You have ${historyData.transactions.length} transactions`);
```

---

## Security Notes

1. **Never expose API keys**: Store them securely, never commit to version control
2. **HTTPS only**: Always use HTTPS in production
3. **Token validation**: Backend validates all JWT tokens
4. **Payment verification**: Razorpay signatures verified on backend
5. **Rate limiting**: Prevents API abuse
6. **Input sanitization**: All inputs validated and sanitized

---

## Support

For issues or questions:
- Check backend logs: `logs/server.log`
- Check MongoDB: `db.tokentransactions.find()`
- Enable debug mode: Set `DEBUG=true` in .env
