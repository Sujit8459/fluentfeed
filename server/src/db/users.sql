-- Existing accounts receive a deterministic temporary handle which they may edit later.
ALTER TABLE users ADD COLUMN IF NOT EXISTS username VARCHAR(30);
UPDATE users SET username = '@user_' || substr(replace(id::text, '-', ''), 1, 8)
WHERE username IS NULL OR btrim(username) = '';
UPDATE users SET username = lower(btrim(username));
ALTER TABLE users ALTER COLUMN username SET NOT NULL;
ALTER TABLE users DROP CONSTRAINT IF EXISTS chk_users_username_format;
ALTER TABLE users ADD CONSTRAINT chk_users_username_format
  CHECK (username = lower(username) AND username ~ '^@[a-z0-9_]{3,29}$');
CREATE UNIQUE INDEX IF NOT EXISTS uq_users_username_lower ON users (lower(username));
