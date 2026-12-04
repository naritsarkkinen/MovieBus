BEGIN;

CREATE TABLE IF NOT EXISTS club_invitations (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  club_id integer NOT NULL REFERENCES clubs(club_id) ON DELETE CASCADE,
  user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
  UNIQUE (club_id, user_id)
);

CREATE TABLE IF NOT EXISTS club_movies (
  club_id integer NOT NULL REFERENCES clubs(club_id) ON DELETE CASCADE,
  tmdb_id integer NOT NULL CHECK (tmdb_id > 0),
  PRIMARY KEY (club_id, tmdb_id)
);

CREATE TABLE IF NOT EXISTS club_reviews (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  club_id integer NOT NULL,
  tmdb_id integer NOT NULL,
  user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  body text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 1500),
  created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (club_id, tmdb_id) REFERENCES club_movies(club_id, tmdb_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS club_invitations_recipient_idx ON club_invitations(user_id, status);
CREATE INDEX IF NOT EXISTS club_reviews_club_idx ON club_reviews(club_id, created_at DESC);

COMMIT;
