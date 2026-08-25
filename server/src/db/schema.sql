-- FluentFeed schema

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TABLE IF EXISTS practice_sessions;
DROP TABLE IF EXISTS connections;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name             VARCHAR(80) NOT NULL,
  username         VARCHAR(30) NOT NULL UNIQUE
                   CHECK (username = lower(username))
                   CHECK (username ~ '^@[a-z0-9_]{3,29}$'),
  english_level    VARCHAR(20) NOT NULL
                   CHECK (english_level IN ('Beginner', 'Intermediate', 'Advanced')),
  learning_goal    VARCHAR(40) NOT NULL
                   CHECK (learning_goal IN ('IELTS', 'TOEFL', 'Job Interview', 'Daily Communication', 'Business English')),
  native_language  VARCHAR(60) NOT NULL,
  country          VARCHAR(60) NOT NULL,
  preferred_time   VARCHAR(20) NOT NULL
                   CHECK (preferred_time IN ('Morning', 'Afternoon', 'Evening', 'Night')),
  bio              VARCHAR(280) NOT NULL DEFAULT '',
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_users_learning_goal
  ON users (learning_goal);

CREATE INDEX idx_users_english_level
  ON users (english_level);

CREATE INDEX idx_users_country
  ON users (country);

CREATE INDEX idx_users_preferred_time
  ON users (preferred_time);

CREATE UNIQUE INDEX uq_users_username_lower
  ON users (lower(username));

CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();


CREATE TABLE connections (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  receiver_id  UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status       VARCHAR(10) NOT NULL DEFAULT 'pending'
               CHECK (status IN ('pending', 'accepted', 'rejected')),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chk_no_self_connection CHECK (sender_id <> receiver_id)
);

CREATE UNIQUE INDEX uq_connection_pair
  ON connections (
    LEAST(sender_id, receiver_id),
    GREATEST(sender_id, receiver_id)
  );

CREATE INDEX idx_connections_sender
  ON connections(sender_id);

CREATE INDEX idx_connections_receiver
  ON connections(receiver_id);

CREATE INDEX idx_connections_status
  ON connections(status);

CREATE TRIGGER trg_connections_updated_at
  BEFORE UPDATE ON connections
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();


CREATE TABLE practice_sessions (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  connection_id        UUID NOT NULL
                       REFERENCES connections(id) ON DELETE CASCADE,

  -- The person who rang first. This must survive the transition to ACTIVE so
  -- the same participant creates the WebRTC offer.
  initiator_id         UUID REFERENCES users(id) ON DELETE SET NULL,
  topic                TEXT NOT NULL,
  status               VARCHAR(20) NOT NULL DEFAULT 'ready'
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
  sender_started       BOOLEAN NOT NULL DEFAULT FALSE,
  receiver_started     BOOLEAN NOT NULL DEFAULT FALSE,
  waiting_expires_at   TIMESTAMPTZ,
  started_at           TIMESTAMPTZ,
  ends_at              TIMESTAMPTZ,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_practice_sessions_connection
  ON practice_sessions(connection_id);

CREATE INDEX idx_practice_sessions_status
  ON practice_sessions(status);

CREATE UNIQUE INDEX uq_practice_current_attempt
  ON practice_sessions(connection_id)
  WHERE status IN ('ready', 'waiting', 'active');

CREATE TRIGGER trg_practice_sessions_updated_at
  BEFORE UPDATE ON practice_sessions
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
