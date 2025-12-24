/**
 * Initializes NoSQL (Mongo) collections and indexes used by token wallet + audits.
 *
 * Usage:
 *   node scripts/initNoSqlTokenCollections.js
 *
 * Requires:
 *   MONGODB_URI
 */

require('dotenv').config();
const mongoose = require('mongoose');

async function main() {
  if (!process.env.MONGODB_URI) {
    console.error('MONGODB_URI is required');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGODB_URI);
  console.log('✅ Connected to MongoDB');

  const TokenWallet = require('../models/S_TokenWallet');
  const TokenAudit = require('../models/S_TokenAudit');
  const OperationLog = require('../models/S_OperationLog');

  await Promise.allSettled([
    TokenWallet.createCollection(),
    TokenAudit.createCollection(),
    OperationLog.createCollection(),
  ]);

  const results = await Promise.allSettled([
    TokenWallet.syncIndexes(),
    TokenAudit.syncIndexes(),
    OperationLog.syncIndexes(),
  ]);

  for (const r of results) {
    if (r.status === 'rejected') {
      console.warn('⚠️  Index sync failed:', r.reason?.message || r.reason);
    }
  }

  console.log('✅ NoSQL token collections/indexes initialized');
  await mongoose.disconnect();
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}


