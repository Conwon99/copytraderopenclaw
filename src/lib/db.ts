import "dotenv/config";
import { PrismaClient } from "../../generated/prisma/client";
// import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

export function makePrisma() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL missing");
  // On Vercel Postgres we use Prisma's default PG driver; no sqlite adapter.
  // Keep adapter import for local experimentation only.
  return new PrismaClient();
}

export const prisma = makePrisma();
