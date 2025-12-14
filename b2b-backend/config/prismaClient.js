/**
 * Prisma Client Configuration
 * Initializes Prisma client for database access
 */
let prisma;

try {
  // Try to use @prisma/client (standard installation)
  const { PrismaClient } = require('../prisma/generator');
  prisma = new PrismaClient({
    log: process.env.NODE_ENV === 'development' 
      ? ['query', 'info', 'warn', 'error']
      : ['error'],
    datasources: {
      db: {
        url: process.env.DATABASE_URL
      }
    }
  });
} catch (error) {
  console.warn('[PRISMA] @prisma/client not found, trying alternative path:', error.message);
  
  try {
    // Fallback to generated client
    const { PrismaClient } = require('../sql/generated/prisma/client');
    prisma = new PrismaClient({
      datasources: {
        db: { url: process.env.DATABASE_URL }
      }
    });
  } catch (fallbackError) {
    console.error('[PRISMA] Failed to initialize Prisma client:', fallbackError.message);
    // Create a mock client that throws errors when used
    prisma = {
      $connect: async () => { throw new Error('Prisma client not initialized'); },
      $disconnect: async () => {},
    };
  }
}

// Handle graceful shutdown
process.on('beforeExit', async () => {
  if (prisma && prisma.$disconnect) {
    await prisma.$disconnect();
  }
});

module.exports = prisma;
