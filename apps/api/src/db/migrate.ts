import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { pool } from "./client.js";

const here = dirname(fileURLToPath(import.meta.url));
const migration = await readFile(resolve(here, "migrations/0001_corridorpay.sql"), "utf8");
try {
  await pool.query(migration);
  console.log("CorridorPay database schema is up to date");
} finally {
  await pool.end();
}
