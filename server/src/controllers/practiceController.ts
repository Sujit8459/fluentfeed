import { Request, Response } from "express";
import { z } from "zod";
import {
  endPractice,
  expireWaitingPractice,
  getPracticeSession,
  startPractice,
} from "../services/practiceService.js";
import { pool } from "../db/pool.js";
import { notifyPracticeUser } from "../services/practiceRealtime.js";
import { ApiError } from "../middleware/errorHandler.js";

const userSchema = z.object({
  userId: z.string().uuid(),
});

const endSchema = userSchema.extend({
  sessionId: z.string().uuid(),
});

function connectionIdFrom(req: Request): string {
  const value = req.params.connectionId;

  if (Array.isArray(value)) {
    throw new Error("Invalid connection ID.");
  }

  return value;
}

export async function getSession(
  req: Request,
  res: Response
) {
  const { userId } = userSchema.parse(req.query);

  const session = await getPracticeSession(
    connectionIdFrom(req),
    userId
  );

  res.json(session);
}

export async function startSession(
  req: Request,
  res: Response
) {
  const { userId } = userSchema.parse(req.body);

  const connectionId = connectionIdFrom(req);
  let session;
  try {
    session = await startPractice(connectionId, userId);
  } catch (error) {
    if (error instanceof ApiError && error.code === "user_busy") {
      notifyPracticeUser(userId, "practice:unavailable", { connectionId, reason: "user_busy" });
    }
    throw error;
  }

  const connection = (await pool.query(
    "SELECT sender_id, receiver_id FROM connections WHERE id = $1",
    [connectionId]
  )).rows[0];

  if (session.status === "waiting" && session.initiatorId === userId && connection) {
    const receiverId = connection.sender_id === userId ? connection.receiver_id : connection.sender_id;
    const caller = (await pool.query("SELECT id, name FROM users WHERE id = $1", [userId])).rows[0];
    notifyPracticeUser(receiverId, "practice:incoming", {
      connectionId,
      sessionId: session.id,
      caller: { id: userId, name: caller?.name ?? "Your partner" },
      topic: session.topic,
      waitingExpiresAt: session.waitingExpiresAt,
    });

    // The database check makes duplicate timers harmless (including StrictMode
    // duplicate requests). Polling remains the fallback after a server restart.
    setTimeout(() => {
      void expireWaitingPractice(session.id).then(async (expired) => {
        if (!expired) return;
        const users = (await pool.query("SELECT sender_id, receiver_id FROM connections WHERE id = $1", [expired.connection_id])).rows[0];
        if (!users) return;
        const payload = { connectionId: expired.connection_id, sessionId: session.id, status: "expired" };
        notifyPracticeUser(users.sender_id, "practice:state", payload);
        notifyPracticeUser(users.receiver_id, "practice:state", payload);
      }).catch((error: unknown) => {
        console.error("Could not expire practice call", error);
      });
    }, 20_500);
  } else if (session.status === "active" && connection) {
    const partnerId = connection.sender_id === userId ? connection.receiver_id : connection.sender_id;
    notifyPracticeUser(partnerId, "practice:state", { connectionId, sessionId: session.id, status: "active" });
  }

  res.json(session);
}

export async function endSession(
  req: Request,
  res: Response
) {
  const { userId, sessionId } = endSchema.parse(req.body);

  const session = await endPractice(
    connectionIdFrom(req),
    sessionId,
    userId
  );

  const connection = (await pool.query(
    "SELECT sender_id, receiver_id FROM connections WHERE id = $1",
    [connectionIdFrom(req)]
  )).rows[0];
  if (connection) {
    const partnerId = connection.sender_id === userId ? connection.receiver_id : connection.sender_id;
    notifyPracticeUser(partnerId, "practice:state", {
      connectionId: connectionIdFrom(req), sessionId, status: session.status,
    });
  }

  res.json(session);
}
