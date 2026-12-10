ALTER TABLE users
  ADD COLUMN IF NOT EXISTS xp_override integer;

ALTER TABLE users
  DROP CONSTRAINT IF EXISTS users_xp_override_check;

ALTER TABLE users
  ADD CONSTRAINT users_xp_override_check
  CHECK (xp_override IS NULL OR xp_override >= 0);
