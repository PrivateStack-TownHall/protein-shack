import { createRequire } from 'module';
const require = createRequire(import.meta.url);

const { PrismaClient } = require('../../../api/node_modules/@prisma/client');

const globalForPrisma = globalThis;

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export default prisma;
