-- FluentFeed schema

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TABLE IF EXISTS connections;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name             VARCHAR(80) NOT NULL,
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

CREATE INDEX idx_users_learning_goal   ON users (learning_goal);
CREATE INDEX idx_users_english_level   ON users (english_level);
CREATE INDEX idx_users_country         ON users (country);
CREATE INDEX idx_users_preferred_time  ON users (preferred_time);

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

-- One relationship per unordered pair, regardless of who sent it first
CREATE UNIQUE INDEX uq_connection_pair
  ON connections (LEAST(sender_id, receiver_id), GREATEST(sender_id, receiver_id));

CREATE INDEX idx_connections_sender    ON connections (sender_id);
CREATE INDEX idx_connections_receiver  ON connections (receiver_id);
CREATE INDEX idx_connections_status    ON connections (status);

CREATE TRIGGER trg_connections_updated_at
  BEFORE UPDATE ON connections
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
