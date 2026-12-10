CREATE TABLE IF NOT EXISTS public.watchlist (
  user_id integer NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  tmdb_id integer NOT NULL CHECK (tmdb_id > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, tmdb_id)
);
