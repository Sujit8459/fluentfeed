import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import path from "path";
import { pool } from "./pool.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function run() {
  await pool.query(readFileSync(path.join(__dirname, "users.sql"), "utf-8"));
  console.log("Username schema applied.");
  await pool.end();
}

run().catch((error) => {
  console.error("Failed to apply username schema:", error);
  process.exit(1);
});
