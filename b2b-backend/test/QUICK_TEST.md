# Quick Test Guide

## Generate Test Token

```bash
npm run test:token
```

Or with a specific user ID:
```bash
npm run test:token 1
```

## Run Complete Middleware Tests

1. **Generate a token:**
   ```bash
   npm run test:token
   ```

2. **Copy the token and set it:**
   ```bash
   export TEST_JWT_TOKEN="your_generated_token_here"
   export TEST_USER_ID="1"
   ```

3. **Run the tests:**
   ```bash
   npm run test:middleware
   ```

## Or Add to .env File

Add these lines to your `.env` file:
```env
JWT_SECRET_KEY=django-insecure-=cldztbc4jg&xl0!x673!*v2_=p$$eu)=7*f#d0#zs$44xx-h^
TEST_JWT_TOKEN=your_generated_token_here
TEST_USER_ID=1
```

Then run:
```bash
npm run test:middleware
```

## Test Session Creation

Once you have a token, test session creation:

```bash
curl -X POST http://localhost:3000/api/new/session/create \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "1",
    "category": "marriage",
    "title": "Test Session"
  }'
```

## Verify JWT Secret is Set

Make sure your `.env` file has:
```env
JWT_SECRET_KEY=django-insecure-=cldztbc4jg&xl0!x673!*v2_=p$$eu)=7*f#d0#zs$44xx-h^
```

Or set it as an environment variable:
```bash
export JWT_SECRET_KEY='django-insecure-=cldztbc4jg&xl0!x673!*v2_=p$$eu)=7*f#d0#zs$44xx-h^'
```


