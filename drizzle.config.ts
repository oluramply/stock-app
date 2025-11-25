import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

config({ path: ".env.local" });

export default defineConfig({
  verbose: true,
  casing: "snake_case",
  dialect: "postgresql",
  out: "./drizzle/migrations",
  schema: "./src/lib/server/db/schema.ts",
  dbCredentials: { url: process.env.DATABASE_URL! },
});
