// Creates the one shared Prisma client (adapter + global cache).
// load env file and get DATABASE_URL from env when tsx file runs
import "dotenv/config"
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../generated/prisma/client";

// If URL doesn't exist throw error, every API route using this throws 500 (Internal server error)
const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is missing. Check your .env file.");
}

// Pg adapter made from URL to connect to database, new PrismaPg builds driver adapter, owns connection pool
const adapter = new PrismaPg({ connectionString });

// global this : access global scope
// as unknown as : doube typecheck, a>. Treat globalThis as unknown w/o , b>. now assume that unknown to  { prisma?: PrismaClient; }
const g = globalThis as unknown as {
  prisma?: PrismaClient;
};

// Resusing the client otherwise create a new connection
// globalThis causes reload not to make a new connection
export const prisma = g.prisma ?? new PrismaClient({ adapter });
if (process.env.NODE_ENV !== "production") g.prisma = prisma;
