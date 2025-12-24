/**
 * Check if a user exists in the database
 * Usage: node test/checkUser.js [userId]
 */

require('dotenv').config();

async function checkUser(userId) {
  console.log(`\n🔍 Checking for user ID: ${userId}\n`);
  console.log('='.repeat(50));

  // Check MongoDB
  try {
    const mongoose = require('mongoose');
    if (process.env.MONGODB_URI) {
      await mongoose.connect(process.env.MONGODB_URI);
      const User = require('../models/User');
      const user = await User.findById(userId);
      
      if (user) {
        console.log('✅ User found in MongoDB:');
        console.log(`   ID: ${user._id}`);
        console.log(`   Email: ${user.email || 'N/A'}`);
        console.log(`   Name: ${user.name || 'N/A'}`);
        await mongoose.disconnect();
        return { found: true, source: 'MongoDB', user };
      } else {
        console.log('❌ User not found in MongoDB');
        await mongoose.disconnect();
      }
    } else {
      console.log('⚠️  MONGODB_URI not set, skipping MongoDB check');
    }
  } catch (error) {
    console.log('⚠️  MongoDB check failed:', error.message);
  }

  // Check Prisma (Astroraag)
  try {
    const { PrismaClient } = require('@prisma/client');
    const prisma = new PrismaClient();
    
    const astroraagUser = await prisma.sso_login.findUnique({
      where: { id: parseInt(userId) },
      select: {
        id: true,
        parentAccountId: true,
        name: true,
        email: true,
        mobile_no: true,
        account_status: true,
      },
    });

    if (astroraagUser) {
      console.log('✅ User found in Prisma (Astroraag):');
      console.log(`   ID: ${astroraagUser.id}`);
      console.log(`   Name: ${astroraagUser.name || 'N/A'}`);
      console.log(`   Email: ${astroraagUser.email || 'N/A'}`);
      console.log(`   Mobile: ${astroraagUser.mobile_no || 'N/A'}`);
      console.log(`   Status: ${astroraagUser.account_status || 'N/A'}`);
      await prisma.$disconnect();
      return { found: true, source: 'Prisma', user: astroraagUser };
    } else {
      console.log('❌ User not found in Prisma (Astroraag)');
      await prisma.$disconnect();
    }
  } catch (error) {
    console.log('⚠️  Prisma check failed:', error.message);
  }

  console.log('\n💡 To test with a valid user:');
  console.log('   1. Find an existing user ID from your database');
  console.log('   2. Generate a token: npm run test:token <userId>');
  console.log('   3. Run tests: npm run test:middleware');
  
  return { found: false, source: null };
}

// Get user ID from command line
const userId = process.argv[2] || '1';

checkUser(userId)
  .then(result => {
    if (result.found) {
      console.log(`\n✅ User exists in ${result.source}`);
      process.exit(0);
    } else {
      console.log('\n❌ User not found in any database');
      process.exit(1);
    }
  })
  .catch(error => {
    console.error('Error:', error);
    process.exit(1);
  });


