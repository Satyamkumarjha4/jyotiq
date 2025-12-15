// src/config/index.js
require("dotenv").config();

let DATABASE;

if (process.env.NODE_ENV === "dev") {
  DATABASE = process.env.DATABASE_URL;
} else {
  DATABASE = process.env.PROD_DBURL;
}

module.exports = {
  port: process.env.PORT || 4000,
  mongoUri: process.env.MONGO_URI,
  databaseUrl: process.env.DATABASE_URL,
  redisUrl: process.env.REDIS_URL,
  openaiApiKey: process.env.OPENAI_API_KEY,
  openaiModel: process.env.OPENAI_MODEL || "gpt-4o-mini",
  kundliSnapshotTTL: parseInt(
    process.env.KUNDLI_SNAPSHOT_TTL_SECONDS || "86400",
    10
  ),
};
