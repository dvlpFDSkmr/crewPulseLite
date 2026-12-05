import "dotenv/config"
import { PrismaPg } from "@prisma/adapter-pg";
// import { PrismaClient } from "@prisma/client/extension";
import { PrismaClient } from "../../generated/prisma/client";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is missing. Check your .env file.");
}

// Pg adapter made from URL to connect to database
const adapter = new PrismaPg({ connectionString });

// global this : access global scope
// as unknown as : doube typecheck, a>. Treat globalThis as unknown w/o , b>. now assume that unknown to  { prisma?: PrismaClient; }
const g = globalThis as unknown as {
  prisma?: PrismaClient;
};

// prisma client made with adapter, globalThis causes reload not to make a new connection
export const prisma = g.prisma ?? new PrismaClient({ adapter });
if (process.env.NODE_ENV !== "production") g.prisma = prisma;
