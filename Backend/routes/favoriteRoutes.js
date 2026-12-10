
import express from 'express';

const TMDB_API = "https://api.themoviedb.org/3";
const TMDB_IMAGE = "https://image.tmdb.org/t/p/w500";

function createFavoriteRoutes(pool, requireAuth, collection = 'favorites') {
  const router = express.Router();
  const table = collection === 'watchlist' ? 'public.watchlist' : 'public.favorites';

  router.use(requireAuth);

  function validTmdbId(value) {
    if (!/^[1-9]\d*$/.test(String(value))) return null;

    const id = Number(value);
    return Number.isSafeInteger(id) && id <= 2147483647
      ? id
      : null;
  }

  async function getMovie(tmdbId) {
    const response = await fetch(
      `${TMDB_API}/movie/${tmdbId}?language=en-US`,
      {
        headers: {
          Authorization: `Bearer ${process.env.TMDB_READ_TOKEN}`,
          Accept: "application/json",
        },
        signal: AbortSignal.timeout(10000),
      }
    );

    if (!response.ok) {
      throw new Error(`TMDB request failed: ${response.status}`);
    }

    const movie = await response.json();

    return {
      tmdb_id: movie.id,
      title: movie.title,
      description: movie.overview,
      release_year: movie.release_date
        ? Number(movie.release_date.slice(0, 4))
        : null,
      genres: movie.genres?.map(g => g.name) ?? [],
      poster_path: movie.poster_path,
      poster_url: movie.poster_path
        ? `${TMDB_IMAGE}${movie.poster_path}`
        : null,
      backdrop_path: movie.backdrop_path,
      tmdb_rating: movie.vote_average,
    };
  }

  router.get("/", async (req, res, next) => {
    try {
      const { rows } = await pool.query(
        `SELECT tmdb_id, created_at
         FROM ${table}
         WHERE user_id = $1
         ORDER BY created_at DESC, tmdb_id DESC`,
        [req.user.id]
      );

      if (!rows.length) return res.json([]);

      if (!process.env.TMDB_READ_TOKEN) {
        throw new Error("TMDB_READ_TOKEN is missing");
      }

      const favorites = [];

      for (let i = 0; i < rows.length; i += 5) {
        const batch = await Promise.all(
          rows.slice(i, i + 5).map(async (favorite) => {
            try {
              return {
                ...(await getMovie(favorite.tmdb_id)),
                created_at: favorite.created_at,
              };
            } catch (error) {
              console.error(
                `TMDB ${favorite.tmdb_id}:`,
                error.message
              );

              return {
                tmdb_id: favorite.tmdb_id,
                title: null,
                poster_url: null,
                created_at: favorite.created_at,
                details_unavailable: true,
              };
            }
          })
        );

        favorites.push(...batch);
      }

      res.json(favorites);
    } catch (error) {
      next(error);
    }
  });

  router.post("/", async (req, res, next) => {
    const tmdbId = validTmdbId(req.body?.tmdb_id);

    if (!tmdbId) {
      return res.status(400).json({
        error: "Invalid TMDB ID",
      });
    }

    try {
      const { rows } = await pool.query(
        `INSERT INTO ${table} (user_id, tmdb_id)
         VALUES ($1, $2)
         ON CONFLICT (user_id, tmdb_id) DO NOTHING
         RETURNING tmdb_id, created_at`,
        [req.user.id, tmdbId]
      );

      res.status(rows.length ? 201 : 200).json(
        rows[0] ?? {
          tmdb_id: tmdbId,
          [collection === 'watchlist' ? 'already_saved' : 'already_favorite']: true,
        }
      );
    } catch (error) {
      next(error);
    }
  });

  router.delete("/:tmdbId", async (req, res, next) => {
    const tmdbId = validTmdbId(req.params.tmdbId);

    if (!tmdbId) {
      return res.status(400).json({
        error: "Invalid TMDB ID",
      });
    }

    try {
      await pool.query(
        `DELETE FROM ${table}
         WHERE user_id = $1 AND tmdb_id = $2`,
        [req.user.id, tmdbId]
      );

      res.status(204).send();
    } catch (error) {
      next(error);
    }
  });

  return router;
}

export default createFavoriteRoutes;
