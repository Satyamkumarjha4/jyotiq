# Redis Installation & Setup Guide

## Quick Install (macOS)

### Option 1: Using the installation script
```bash
cd /Users/subhasish/Documents/jyotiq-web-module/b2b-backend
./scripts/install-redis.sh
```

### Option 2: Manual installation with Homebrew
```bash
# Install Redis
brew install redis

# Start Redis as a service (runs in background)
brew services start redis

# Or run Redis in foreground
redis-server
```

### Option 3: Using Docker
```bash
# Run Redis in Docker container
docker run -d -p 6379:6379 --name redis redis:latest

# Check if running
docker ps
```

## Verify Installation

```bash
# Check Redis version
redis-server --version

# Test Redis connection
redis-cli ping
# Should return: PONG

# Connect to Redis CLI
redis-cli
```

## Configuration

### Add to .env file
```env
REDIS_URL=redis://localhost:6379
```

### Or for Redis with password
```env
REDIS_URL=redis://:password@localhost:6379
```

### Or for remote Redis (Upstash, etc.)
```env
REDIS_URL=redis://default:password@host:port
# or
UPSTASH_REDIS_REST_URL=https://your-redis-url.upstash.io
```

## Start/Stop Redis

### Start Redis
```bash
# As a service (background)
brew services start redis

# In foreground (for testing)
redis-server
```

### Stop Redis
```bash
# Stop service
brew services stop redis

# Or if running in foreground, press Ctrl+C
```

### Check Redis status
```bash
brew services list | grep redis
```

## Redis CLI Commands

```bash
# Connect to Redis CLI
redis-cli

# Inside Redis CLI:
# - SET key value
# - GET key
# - DEL key
# - KEYS *
# - FLUSHALL (clear all data)
# - EXIT
```

## Testing Redis Connection in Node.js

```bash
# Test Redis connection
node -e "
const redis = require('ioredis');
const client = new redis(process.env.REDIS_URL || 'redis://localhost:6379');
client.ping().then(() => {
  console.log('✅ Redis connected!');
  process.exit(0);
}).catch(err => {
  console.error('❌ Redis connection failed:', err.message);
  process.exit(1);
});
"
```

## Troubleshooting

### Redis not starting
```bash
# Check if port 6379 is already in use
lsof -i :6379

# Kill process if needed
kill -9 <PID>
```

### Redis connection refused
- Make sure Redis is running: `brew services list | grep redis`
- Check Redis URL in .env file
- Verify port 6379 is not blocked by firewall

### Install ioredis package
```bash
npm install ioredis
```

## Production Setup

For production, consider:
- **Upstash Redis**: Serverless Redis (free tier available)
- **Redis Cloud**: Managed Redis service
- **AWS ElastiCache**: AWS managed Redis
- **Self-hosted**: Your own Redis server

### Upstash Redis (Recommended for production)
1. Sign up at https://upstash.com
2. Create a Redis database
3. Copy the REST URL
4. Add to .env:
   ```env
   UPSTASH_REDIS_REST_URL=https://your-redis-url.upstash.io
   ```


