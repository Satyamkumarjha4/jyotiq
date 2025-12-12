// src/config/redis.js
const IORedis = require("ioredis");
const { redisUrl } = require("./index");

let redis;
function getRedisClient() {
  if (!redis) {
    if (!redisUrl) {
      console.warn("REDIS_URL not set. Redis cache disabled.");
      redis = null;
    } else {
      redis = new IORedis(redisUrl, { maxRetriesPerRequest: 2 });
      redis.on("connect", () => console.log("✅ Redis connected"));
      redis.on("error", (e) => console.error("Redis error:", e));
    }
  }
  return redis;
}

module.exports = { getRedisClient };
