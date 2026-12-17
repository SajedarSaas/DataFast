import fs from "node:fs";
import path from "node:path";
import { Pool } from "@neondatabase/serverless";

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const sql = fs.readFileSync(path.join(process.cwd(), "db", "postgres-schema.sql"), "utf8");
await pool.query(sql);
const r = await pool.query(
  "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name"
);
console.log("Neon Postgres tables ready:", r.rows.map((x) => x.table_name));
await pool.end();
