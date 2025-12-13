const { getRedisClient } = require("../config/redis");
const redis = getRedisClient();
const TTL = 60 * 60 * 24; // 24 hours

async function getCache(userId, category) {
  const key = `pyjhora:user:${userId}:${category}`;
  const raw = await redis.get(key);
  return raw ? JSON.parse(raw) : null;
}

async function setCache(userId, category, data) {
  const key = `pyjhora:user:${userId}:${category}`;
  await redis.set(key, JSON.stringify(data), "EX", TTL);
}

module.exports = { getCache, setCache };
