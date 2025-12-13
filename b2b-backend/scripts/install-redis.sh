#!/bin/sh

# Redis Installation Script for macOS
# This script installs Redis using Homebrew
# Works with bash, zsh, or sh

set -e

echo "🔴 Redis Installation Script"
echo "============================"
echo ""

# Check if Homebrew is installed
if ! command -v brew &> /dev/null; then
    echo "❌ Homebrew is not installed."
    echo "   Please install Homebrew first:"
    echo "   /bin/bash -c \"\$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)\""
    exit 1
fi

echo "✅ Homebrew found"
echo ""

# Check if Redis is already installed
if command -v redis-server &> /dev/null; then
    echo "✅ Redis is already installed"
    redis-server --version
    echo ""
    echo "To start Redis:"
    echo "  brew services start redis"
    echo "  # or"
    echo "  redis-server"
    exit 0
fi

echo "📦 Installing Redis..."
echo ""

# Install Redis
brew install redis

echo ""
echo "✅ Redis installed successfully!"
echo ""
echo "📋 Next Steps:"
echo "=============="
echo ""
echo "1. Start Redis server:"
echo "   brew services start redis"
echo "   # or run in foreground:"
echo "   redis-server"
echo ""
echo "2. Test Redis connection:"
echo "   redis-cli ping"
echo "   # Should return: PONG"
echo ""
echo "3. Add to your .env file:"
echo "   REDIS_URL=redis://localhost:6379"
echo ""
echo "4. Stop Redis (if needed):"
echo "   brew services stop redis"
echo ""

