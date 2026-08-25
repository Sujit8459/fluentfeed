import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import path from "path";
import { pool } from "./pool.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function run() {
  const sql = readFileSync(
    path.join(__dirname, "practice.sql"),
    "utf-8"
  );

  await pool.query(sql);

  console.log("Practice session schema applied.");

  await pool.end();
}

run().catch((err) => {
  console.error("Failed to apply practice schema:", err);
  process.exit(1);
});