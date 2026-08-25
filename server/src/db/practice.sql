CREATE TABLE IF NOT EXISTS practice_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  connection_id UUID NOT NULL
    REFERENCES connections(id)
    ON DELETE CASCADE,

  initiator_id UUID
    REFERENCES users(id)
    ON DELETE SET NULL,

  topic VARCHAR(280) NOT NULL,

  status VARCHAR(12) NOT NULL DEFAULT 'ready'
    CHECK (
      status IN (
        'ready',
        'waiting',
        'active',
        'ended',
        'expired',
        'cancelled'
      )
    ),

  sender_started BOOLEAN NOT NULL DEFAULT false,
  receiver_started BOOLEAN NOT NULL DEFAULT false,

  waiting_expires_at TIMESTAMPTZ,
  started_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,

  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Upgrade databases created by the original one-session-per-connection
-- schema. A connection can have many historical attempts.
ALTER TABLE practice_sessions
  DROP CONSTRAINT IF EXISTS practice_sessions_connection_id_key;

ALTER TABLE practice_sessions
  ADD COLUMN IF NOT EXISTS initiator_id UUID
    REFERENCES users(id)
    ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_practice_connection
  ON practice_sessions(connection_id);

CREATE INDEX IF NOT EXISTS idx_practice_status
  ON practice_sessions(status);

CREATE INDEX IF NOT EXISTS idx_practice_latest
  ON practice_sessions(connection_id, created_at DESC);

-- There may be only one *current* attempt, but any number of completed
-- attempts. This also protects the ready-session creation race.
CREATE UNIQUE INDEX IF NOT EXISTS uq_practice_current_attempt
  ON practice_sessions(connection_id)
  WHERE status IN ('ready', 'waiting', 'active');
