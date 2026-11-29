import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { requireDatabaseUrl } from "@/lib/env";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

// Do not construct the adapter during module evaluation. Next.js evaluates route
// modules while building, and a production build must not need live DB credentials.
export function getPrisma() {
  if (globalForPrisma.prisma) return globalForPrisma.prisma;

  const client = new PrismaClient({ adapter: new PrismaPg({ connectionString: requireDatabaseUrl() }) });
  if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = client;
  return client;
}
