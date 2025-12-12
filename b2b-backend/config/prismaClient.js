const { PrismaClient } = require('../prisma/generator');

// const prisma = new PrismaClient();
const prisma = new PrismaClient({
  datasources: {
    db: { url: process.env.DATABASE_URL }
  }
});

module.exports = prisma;
