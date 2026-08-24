import { Request, Response } from "express";
import { pool } from "../db/pool.js";
import { toUserDto } from "../utils/mappers.js";

export async function listUsers(req: Request, res: Response) {
  const { englishLevel, learningGoal, country, preferredTime, excludeId } = req.query;

  const conditions: string[] = [];
  const values: unknown[] = [];

  function addFilter(column: string, value: unknown) {
    if (typeof value === "string" && value.length > 0) {
      values.push(value);
      conditions.push(`${column} = $${values.length}`);
    }
  }

  addFilter("english_level", englishLevel);
  addFilter("learning_goal", learningGoal);
  addFilter("country", country);
  addFilter("preferred_time", preferredTime);

  if (typeof excludeId === "string" && excludeId.length > 0) {
    values.push(excludeId);
    conditions.push(`id <> $${values.length}`);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const result = await pool.query(`SELECT * FROM users ${where} ORDER BY created_at DESC`, values);

  res.json(result.rows.map(toUserDto));
}
