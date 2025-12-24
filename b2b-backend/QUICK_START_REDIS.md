# Quick Start: Redis Installation

## Method 1: Using npm script (Easiest)

```bash
cd /Users/subhasish/Documents/jyotiq-web-module/b2b-backend
npm run install:redis
```

## Method 2: Run script directly

```bash
cd /Users/subhasish/Documents/jyotiq-web-module/b2b-backend
./scripts/install-redis.sh
```

## Method 3: Manual installation with Homebrew

```bash
# Install Redis
brew install redis

# Start Redis
brew services start redis

# Test Redis
redis-cli ping
```

## After Installation

### 1. Start Redis Server

```bash
# Start as background service (recommended)
brew services start redis

# Or run in foreground
redis-server
```

### 2. Verify Redis is Running

```bash
# Test connection
redis-cli ping
# Should return: PONG
```

### 3. Add to .env File

Add this line to your `.env` file in `b2b-backend`:

```env
REDIS_URL=redis://localhost:6379
```

### 4. Restart Your Server

```bash
npm run dev
```

## Check Redis Status

```bash
# Check if Redis is running
brew services list | grep redis

# Should show: redis started
```

## Common Commands

```bash
# Start Redis
brew services start redis

# Stop Redis
brew services stop redis

# Restart Redis
brew services restart redis

# Connect to Redis CLI
redis-cli

# Inside Redis CLI, try:
# - SET test "hello"
# - GET test
# - KEYS *
# - EXIT
```

## Troubleshooting

### If Redis won't start:
```bash
# Check if port 6379 is in use
lsof -i :6379

# Kill the process if needed
kill -9 <PID>
```

### If you get "command not found":
```bash
# Make sure Homebrew is installed
brew --version

# If not installed, install it:
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```


