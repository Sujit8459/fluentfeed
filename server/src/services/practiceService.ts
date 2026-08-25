import { Pool, PoolClient } from "pg";
import { pool } from "../db/pool.js";
import { ApiError } from "../middleware/errorHandler.js";

const WAITING_SECONDS = 20;
const PRACTICE_MINUTES = 5;
const MISSIONS = [
  "Will AI replace teachers in the future?", "What's a tradition from your country you'd never give up?", "Should social media have a minimum age limit?", "Describe the best meal you've ever had, in detail.", "Is it better to travel alone or with others?", "What job did you dream of as a child, and why?", "Should university education be free for everyone?", "What's a skill every adult should learn?", "Describe your ideal weekend from morning to night.", "Is remote work better than working in an office?", "What's a book or film that changed how you think?", "Should cities ban private cars from their centers?", "What does 'success' mean to you personally?", "Is it more important to be liked or respected?", "Describe a mistake that taught you something valuable.",
];

type Queryable = Pool | PoolClient;
type ConnectionRow = { id: string; sender_id: string; receiver_id: string; status: string };
const randomMission = () => MISSIONS[Math.floor(Math.random() * MISSIONS.length)];

function getRole(connection: ConnectionRow, userId: string) {
  if (connection.sender_id === userId) return "sender";
  if (connection.receiver_id === userId) return "receiver";
  throw new ApiError(403, "forbidden", "You are not part of this connection.");
}

async function getConnection(db: Queryable, connectionId: string, userId: string, lock = false) {
  const result = await db.query(`SELECT id, sender_id, receiver_id, status FROM connections WHERE id = $1${lock ? " FOR UPDATE" : ""}`, [connectionId]);
  if (!result.rows[0]) throw new ApiError(404, "not_found", "Connection not found.");
  const connection = result.rows[0] as ConnectionRow;
  if (connection.status !== "accepted") throw new ApiError(409, "invalid_state", "Practice is only available for accepted connections.");
  getRole(connection, userId);
  return connection;
}

function mapSession(row: any, userId: string, connection: ConnectionRow) {
  const role = getRole(connection, userId);
  return {
    id: row.id, connectionId: row.connection_id, topic: row.topic, status: row.status, initiatorId: row.initiator_id,
    senderStarted: row.sender_started, receiverStarted: row.receiver_started,
    youStarted: role === "sender" ? row.sender_started : row.receiver_started,
    partnerStarted: role === "sender" ? row.receiver_started : row.sender_started,
    waitingExpiresAt: row.waiting_expires_at, startedAt: row.started_at, endsAt: row.ends_at,
  };
}

async function currentSession(db: Queryable, connectionId: string) {
  const result = await db.query(`SELECT * FROM practice_sessions WHERE connection_id = $1 AND status IN ('ready', 'waiting', 'active') ORDER BY created_at DESC LIMIT 1 FOR UPDATE`, [connectionId]);
  return result.rows[0] ?? null;
}

async function createSession(db: Queryable, connectionId: string) {
  return (await db.query(`INSERT INTO practice_sessions (connection_id, topic, status) VALUES ($1, $2, 'ready') RETURNING *`, [connectionId, randomMission()])).rows[0];
}

async function expireOrEndIfDue(db: Queryable, session: any) {
  const now = Date.now();
  const expired = session.status === "waiting" && session.waiting_expires_at && new Date(session.waiting_expires_at).getTime() <= now;
  const ended = session.status === "active" && session.ends_at && new Date(session.ends_at).getTime() <= now;
  if (!expired && !ended) return session;
  await db.query("UPDATE practice_sessions SET status = $2, updated_at = now() WHERE id = $1", [session.id, expired ? "expired" : "ended"]);
  return null;
}

async function lockParticipants(client: PoolClient, firstUserId: string, secondUserId: string) {
  // A stable lock order prevents A→B and C→B requests from both passing the
  // availability check before either has committed its WAITING row.
  for (const userId of [firstUserId, secondUserId].sort()) {
    await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", [userId]);
  }
}

async function assertParticipantsAvailable(client: PoolClient, connection: ConnectionRow, currentSessionId: string | null) {
  const participants = [connection.sender_id, connection.receiver_id];

  // A server restart cannot leave a timed-out row permanently busy. Transition
  // only the two participants' due attempts before checking availability.
  await client.query(
    `UPDATE practice_sessions AS s SET status = CASE WHEN s.status = 'waiting' THEN 'expired' ELSE 'ended' END,
     updated_at = now() FROM connections AS c WHERE s.connection_id = c.id
     AND s.status IN ('waiting', 'active')
     AND (s.status = 'waiting' AND s.waiting_expires_at <= now() OR s.status = 'active' AND s.ends_at <= now())
     AND ($1 = c.sender_id OR $1 = c.receiver_id OR $2 = c.sender_id OR $2 = c.receiver_id)`,
    participants
  );

  const busy = await client.query(
    `SELECT s.id FROM practice_sessions AS s JOIN connections AS c ON c.id = s.connection_id
     WHERE s.status IN ('waiting', 'active') AND ($3::uuid IS NULL OR s.id <> $3)
     AND ($1 = c.sender_id OR $1 = c.receiver_id OR $2 = c.sender_id OR $2 = c.receiver_id)
     LIMIT 1 FOR UPDATE`,
    [...participants, currentSessionId]
  );
  if (busy.rows[0]) {
    throw new ApiError(409, "user_busy", "User is currently unavailable for another practice call.");
  }
}

/** Returns the one shared current attempt. Completed attempts remain history. */
export async function getPracticeSession(connectionId: string, userId: string) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const connection = await getConnection(client, connectionId, userId, true);
    let session = await currentSession(client, connectionId);
    if (session) session = await expireOrEndIfDue(client, session);
    if (!session) session = await createSession(client, connectionId);
    await client.query("COMMIT");
    return mapSession(session, userId, connection);
  } catch (error) { await client.query("ROLLBACK"); throw error; } finally { client.release(); }
}

export async function startPractice(connectionId: string, userId: string) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const connection = await getConnection(client, connectionId, userId, true);
    const role = getRole(connection, userId);
    let session = await currentSession(client, connectionId);
    if (session) session = await expireOrEndIfDue(client, session);
    if (session?.status === "active" || (session?.status === "waiting" && session.initiator_id === userId)) {
      await client.query("COMMIT");
      return mapSession(session, userId, connection);
    }

    // A READY attempt is not busy. Immediately before turning it into WAITING
    // (or answering it), lock and check both people across every connection.
    await lockParticipants(client, connection.sender_id, connection.receiver_id);
    await assertParticipantsAvailable(client, connection, session?.id ?? null);
    if (!session) session = await createSession(client, connectionId);

    const senderStarted = role === "sender" ? true : session.sender_started;
    const receiverStarted = role === "receiver" ? true : session.receiver_started;
    if (!session.initiator_id) {
      session = (await client.query(`UPDATE practice_sessions SET status = 'waiting', initiator_id = $2, sender_started = $3, receiver_started = $4, waiting_expires_at = now() + interval '${WAITING_SECONDS} seconds', updated_at = now() WHERE id = $1 RETURNING *`, [session.id, userId, senderStarted, receiverStarted])).rows[0];
    } else {
      session = (await client.query(`UPDATE practice_sessions SET status = 'active', sender_started = true, receiver_started = true, waiting_expires_at = NULL, started_at = now(), ends_at = now() + interval '${PRACTICE_MINUTES} minutes', updated_at = now() WHERE id = $1 RETURNING *`, [session.id])).rows[0];
    }
    await client.query("COMMIT");
    return mapSession(session, userId, connection);
  } catch (error) { await client.query("ROLLBACK"); throw error; } finally { client.release(); }
}

export async function endPractice(connectionId: string, sessionId: string, userId: string) {
  const connection = await getConnection(pool, connectionId, userId);
  const result = await pool.query(`UPDATE practice_sessions SET status = CASE WHEN status = 'waiting' THEN 'cancelled' ELSE 'ended' END, updated_at = now() WHERE id = $1 AND connection_id = $2 AND status IN ('waiting', 'active') RETURNING *`, [sessionId, connectionId]);
  if (!result.rows[0]) throw new ApiError(409, "invalid_state", "This practice attempt is no longer active.");
  return mapSession(result.rows[0], userId, connection);
}

/** Used by the notification timeout; safe to call more than once. */
export async function expireWaitingPractice(sessionId: string) {
  const result = await pool.query(
    `UPDATE practice_sessions SET status = 'expired', updated_at = now()
     WHERE id = $1 AND status = 'waiting' AND waiting_expires_at <= now()
     RETURNING connection_id, initiator_id`,
    [sessionId]
  );
  return result.rows[0] ?? null;
}
