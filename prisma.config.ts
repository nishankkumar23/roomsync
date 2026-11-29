import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Prisma commands that connect to Postgres fail clearly when this is not configured.
    // Keeping it optional here lets `prisma generate` run in credential-free CI.
    url: process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? "",
  },
});
