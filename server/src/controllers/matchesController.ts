import { Request, Response } from "express";
import { pool } from "../db/pool.js";
import { rankMatches } from "../services/matching.js";
import { toUserDto } from "../utils/mappers.js";
import { ApiError } from "../middleware/errorHandler.js";

export async function getMatches(req: Request, res: Response) {
  const { userId } = req.params;
  const { englishLevel, learningGoal, country, preferredTime, limit } = req.query;

  const currentResult = await pool.query("SELECT * FROM users WHERE id = $1", [userId]);
  if (currentResult.rows.length === 0) {
    throw new ApiError(404, "not_found", "User not found.");
  }
  const current = currentResult.rows[0];

  const conditions: string[] = ["id <> $1"];
  const values: unknown[] = [userId];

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

  const candidatesResult = await pool.query(
    `SELECT * FROM users WHERE ${conditions.join(" AND ")}`,
    values
  );

  const hasFilters = Boolean(englishLevel || learningGoal || country || preferredTime);
  const parsedLimit = Number(limit) || (hasFilters ? candidatesResult.rows.length : 5);

  const ranked = rankMatches(
    {
      id: current.id,
      learning_goal: current.learning_goal,
      english_level: current.english_level,
      preferred_time: current.preferred_time,
      country: current.country,
      native_language: current.native_language,
    },
    candidatesResult.rows,
    parsedLimit
  );

  res.json(
    ranked.map((m) => ({
      user: toUserDto(m.user),
      score: m.score,
      reasons: m.reasons,
    }))
  );
}
