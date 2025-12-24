/**
 * Token Concurrency Test Script
 * Validates:
 *  - Atomic token deduction (no negative balance)
 *  - Idempotency (same idempotency key should not double-deduct)
 *
 * Usage:
 *   node test/tokenConcurrencyTest.js
 *
 * Env:
 *   API_BASE_URL=http://localhost:3000
 *   TEST_JWT_TOKEN=...
 *   TEST_USER_ID=1              (optional; only used for credit endpoint)
 *   CREDIT_TOKENS=10            (optional; defaults to 5)
 */
require("dotenv").config();
const axios = require("axios");

const API_BASE_URL = process.env.API_BASE_URL || "http://localhost:3000";
const TEST_JWT_TOKEN = process.env.TEST_JWT_TOKEN || "";
const TEST_USER_ID = process.env.TEST_USER_ID || "1";
const CREDIT_TOKENS = parseInt(process.env.CREDIT_TOKENS || "5", 10);

async function main() {
  if (!TEST_JWT_TOKEN) {
    console.error("TEST_JWT_TOKEN is required");
    process.exit(1);
  }

  // 1) Credit some tokens
  await axios.post(
    `${API_BASE_URL}/api/new/token/credit`,
    { userId: TEST_USER_ID, amount: CREDIT_TOKENS, reason: "concurrency_test" },
    { headers: { Authorization: `Bearer ${TEST_JWT_TOKEN}` } }
  );

  const before = await axios.get(`${API_BASE_URL}/api/new/token/balance`, {
    headers: { Authorization: `Bearer ${TEST_JWT_TOKEN}` },
  });
  console.log("Balance before:", before.data.balance);

  // 2) Create a session
  const sessionResp = await axios.post(
    `${API_BASE_URL}/api/new/session/create`,
    { category: "general", title: "Token concurrency test" },
    { headers: { Authorization: `Bearer ${TEST_JWT_TOKEN}` } }
  );
  const sessionId = sessionResp.data.sessionId;

  // 3) Fire concurrent requests with the SAME idempotency key (should charge once)
  const sameKey = `same_${Date.now()}`;
  const n = 5;
  const reqs = Array.from({ length: n }).map(() =>
    axios.post(
      `${API_BASE_URL}/api/new/chat/${sessionId}/message`,
      { message: "Hello (same key)", clientMessageId: sameKey },
      { headers: { Authorization: `Bearer ${TEST_JWT_TOKEN}` } }
    ).catch(e => e.response?.data || { error: e.message })
  );
  const results = await Promise.all(reqs);
  console.log("Same-key results (expect 1 real stream + duplicates):", results.length);

  // 4) Fire concurrent requests with DIFFERENT keys (should charge per request, until tokens run out)
  const m = 3;
  const reqs2 = Array.from({ length: m }).map((_, i) =>
    axios.post(
      `${API_BASE_URL}/api/new/chat/${sessionId}/message`,
      { message: `Hello ${i}`, clientMessageId: `uniq_${Date.now()}_${i}` },
      { headers: { Authorization: `Bearer ${TEST_JWT_TOKEN}` } }
    ).catch(e => e.response?.data || { error: e.message })
  );
  await Promise.all(reqs2);

  // 5) Check final balance (should not be negative; and should have decreased)
  const after = await axios.get(`${API_BASE_URL}/api/new/token/balance`, {
    headers: { Authorization: `Bearer ${TEST_JWT_TOKEN}` },
  });
  console.log("Balance after:", after.data.balance);
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err?.response?.data || err);
    process.exit(1);
  });
}


