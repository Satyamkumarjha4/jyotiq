// src/config/redis.js
/**
 * Redis Client Configuration
 * Provides Redis client with graceful fallback if Redis is not available
 */

let IORedis;
try {
  IORedis = require("ioredis");
} catch (error) {
  console.warn("[REDIS] ioredis package not installed. Redis functionality will be disabled.");
  console.warn("[REDIS] To enable Redis, run: npm install ioredis");
  IORedis = null;
}

const { redisUrl } = require("./index");

let redis;
let redisInitialized = false;

function getRedisClient() {
  // If ioredis is not installed, return null
  if (!IORedis) {
    if (!redisInitialized) {
      console.warn("[REDIS] Redis client not available - ioredis package not installed");
      redisInitialized = true;
    }
    return null;
  }

  // If Redis URL is not configured, return null
  if (!redisUrl) {
    if (!redisInitialized) {
      console.warn("[REDIS] REDIS_URL not set. Redis cache disabled.");
      redisInitialized = true;
    }
    return null;
  }

  // Initialize Redis client if not already initialized
  if (!redis) {
    try {
      redis = new IORedis(redisUrl, {
        maxRetriesPerRequest: 2,
        retryStrategy: (times) => {
          const delay = Math.min(times * 50, 2000);
          return delay;
        },
        reconnectOnError: (err) => {
          const targetError = 'READONLY';
          if (err.message.includes(targetError)) {
            return true;
          }
          return false;
        },
      });

      redis.on("connect", () => {
        console.log("✅ Redis connected");
        redisInitialized = true;
      });

      redis.on("ready", () => {
        console.log("✅ Redis ready");
      });

      redis.on("error", (e) => {
        console.error("[REDIS] Redis error:", e.message);
        // Don't crash the app if Redis fails
      });

      redis.on("close", () => {
        console.warn("[REDIS] Redis connection closed");
      });

      redis.on("reconnecting", () => {
        console.log("[REDIS] Redis reconnecting...");
      });
    } catch (error) {
      console.error("[REDIS] Failed to initialize Redis client:", error.message);
      redis = null;
      return null;
    }
  }

  return redis;
}

module.exports = { getRedisClient };
