BEGIN;

CREATE TABLE IF NOT EXISTS club_messages (
  message_id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  club_id integer NOT NULL REFERENCES clubs(club_id) ON DELETE CASCADE,
  user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content text NOT NULL CHECK (char_length(content) BETWEEN 1 AND 1000),
  created_at timestamp NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS club_messages_club_created_idx
  ON club_messages(club_id, created_at DESC, message_id DESC);

COMMIT;
