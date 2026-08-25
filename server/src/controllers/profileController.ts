import { Request, Response } from "express";
import { pool } from "../db/pool.js";
import { toUserDto } from "../utils/mappers.js";
import { profileSchema, profileUpdateSchema } from "../utils/validation.js";
import { ApiError } from "../middleware/errorHandler.js";

export async function createProfile(req: Request, res: Response) {
  const data = profileSchema.parse(req.body);

  const result = await pool.query(
    `INSERT INTO users (name, username, english_level, learning_goal, native_language, country, preferred_time, bio)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING *`,
    [data.name, data.username, data.englishLevel, data.learningGoal, data.nativeLanguage, data.country, data.preferredTime, data.bio]
  );

  res.status(201).json(toUserDto(result.rows[0]));
}

export async function getProfile(req: Request, res: Response) {
  const { id } = req.params;
  const result = await pool.query("SELECT * FROM users WHERE id = $1", [id]);

  if (result.rows.length === 0) {
    throw new ApiError(404, "not_found", "Profile not found.");
  }

  res.json(toUserDto(result.rows[0]));
}

export async function updateProfile(req: Request, res: Response) {
  const { id } = req.params;
  const data = profileUpdateSchema.parse(req.body);

  const fieldMap: Record<string, string> = {
    name: "name",
    username: "username",
    englishLevel: "english_level",
    learningGoal: "learning_goal",
    nativeLanguage: "native_language",
    country: "country",
    preferredTime: "preferred_time",
    bio: "bio",
  };

  const entries = Object.entries(data).filter(([, v]) => v !== undefined);
  if (entries.length === 0) {
    throw new ApiError(400, "validation_error", "No fields provided to update.");
  }

  const setClauses = entries.map(([key], i) => `${fieldMap[key]} = $${i + 2}`);
  const values = entries.map(([, v]) => v);

  const result = await pool.query(
    `UPDATE users SET ${setClauses.join(", ")} WHERE id = $1 RETURNING *`,
    [id, ...values]
  );

  if (result.rows.length === 0) {
    throw new ApiError(404, "not_found", "Profile not found.");
  }

  res.json(toUserDto(result.rows[0]));
}
