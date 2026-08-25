import { Request, Response } from "express";
import { pool } from "../db/pool.js";
import { toConnectionDto } from "../utils/mappers.js";
import { connectionCreateSchema, connectionUpdateSchema } from "../utils/validation.js";
import { ApiError } from "../middleware/errorHandler.js";

const SELECT_WITH_USERS = `
  SELECT
    c.*,
    s.name AS sender_name, s.username AS sender_username, s.english_level AS sender_english_level, s.learning_goal AS sender_learning_goal,
    s.native_language AS sender_native_language, s.country AS sender_country,
    s.preferred_time AS sender_preferred_time, s.bio AS sender_bio,
    r.name AS receiver_name, r.username AS receiver_username, r.english_level AS receiver_english_level, r.learning_goal AS receiver_learning_goal,
    r.native_language AS receiver_native_language, r.country AS receiver_country,
    r.preferred_time AS receiver_preferred_time, r.bio AS receiver_bio
  FROM connections c
  JOIN users s ON s.id = c.sender_id
  JOIN users r ON r.id = c.receiver_id
`;

export async function createConnection(req: Request, res: Response) {
  const { senderId, receiverId } = connectionCreateSchema.parse(req.body);

  if (senderId === receiverId) {
    throw new ApiError(400, "self_connection", "You cannot send a connection request to yourself.");
  }

  const usersCheck = await pool.query("SELECT id FROM users WHERE id IN ($1::uuid, $2::uuid)", [senderId, receiverId]);
  if (usersCheck.rows.length < 2) {
    throw new ApiError(404, "not_found", "One of the referenced users does not exist.");
  }

  const existing = await pool.query(
    `SELECT * FROM connections
     WHERE LEAST(sender_id, receiver_id) = LEAST($1::uuid, $2::uuid)
       AND GREATEST(sender_id, receiver_id) = GREATEST($1::uuid, $2::uuid)`,
    [senderId, receiverId]
  );
  if (existing.rows.length > 0) {
    throw new ApiError(409, "conflict", "A connection request already exists between these users.");
  }

  const result = await pool.query(
    `INSERT INTO connections (sender_id, receiver_id, status) VALUES ($1, $2, 'pending') RETURNING id`,
    [senderId, receiverId]
  );

  const withUsers = await pool.query(`${SELECT_WITH_USERS} WHERE c.id = $1`, [result.rows[0].id]);
  res.status(201).json(toConnectionDto(withUsers.rows[0]));
}

export async function listConnections(req: Request, res: Response) {
  const { userId } = req.params;

  const userCheck = await pool.query("SELECT id FROM users WHERE id = $1", [userId]);
  if (userCheck.rows.length === 0) {
    throw new ApiError(404, "not_found", "User not found.");
  }

  const result = await pool.query(
    `${SELECT_WITH_USERS} WHERE c.sender_id = $1 OR c.receiver_id = $1 ORDER BY c.created_at DESC`,
    [userId]
  );

  const all = result.rows.map(toConnectionDto);

  res.json({
    incoming: all.filter((c) => c.receiverId === userId && c.status === "pending"),
    outgoing: all.filter((c) => c.senderId === userId && c.status !== "accepted"),
    connected: all.filter((c) => c.status === "accepted"),
  });
}

export async function updateConnection(req: Request, res: Response) {
  const { id } = req.params;
  const { status } = connectionUpdateSchema.parse(req.body);

  const current = await pool.query("SELECT * FROM connections WHERE id = $1", [id]);
  if (current.rows.length === 0) {
    throw new ApiError(404, "not_found", "Connection request not found.");
  }
  if (current.rows[0].status !== "pending") {
    throw new ApiError(409, "invalid_state", `Connection request is already ${current.rows[0].status}.`);
  }

  const result = await pool.query(
    "UPDATE connections SET status = $1 WHERE id = $2 RETURNING id",
    [status, id]
  );

  const withUsers = await pool.query(`${SELECT_WITH_USERS} WHERE c.id = $1`, [result.rows[0].id]);
  res.json(toConnectionDto(withUsers.rows[0]));
}
