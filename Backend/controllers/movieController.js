
import pool from '../config/database.js';
import * as tmdb from '../services/tmdbService.js';

function formatMovie(movie, genreNames) {
  const genres = movie.genres
    ? movie.genres.map(genre => genre.name)
    : (movie.genre_ids || [])
        .map(id => genreNames.get(id))
        .filter(Boolean);

  return {
    id: movie.id,
    title: movie.title,
    release_year: Number(movie.release_date?.slice(0, 4)) || null,
    genre: genres.join(', '),
    description: movie.overview,
    poster_path: movie.poster_path,
    backdrop_path: movie.backdrop_path
  };
}

async function addRatings(movies) {
  if (!movies.length) return movies;

  const { rows } = await pool.query(
    `SELECT tmdb_id, ROUND(AVG(score)::numeric, 1) AS average_rating,
            COUNT(*)::int AS rating_count
     FROM ratings
     WHERE tmdb_id = ANY($1::int[])
     GROUP BY tmdb_id`,
    [movies.map(movie => movie.id)]
  );

  const summaries = new Map(
    rows.map(row => [row.tmdb_id, row])
  );

  return movies.map(movie => ({
    ...movie,
    average_rating: summaries.get(movie.id)?.average_rating ?? null,
    rating_count: summaries.get(movie.id)?.rating_count ?? 0
  }));
}


async function getMovies(req, res, next) {
  try {
    const search = String(req.query.search || '').trim();
    const genre = String(req.query.genre || '').trim().toLowerCase();
    const actorId = Number.parseInt(req.query.actor, 10) || null;
    const pageNumber = Math.max(
      1,
      Number.parseInt(req.query.page, 10) || 1
    );

    const [page, catalogue] = await Promise.all([
      actorId
        ? tmdb.getPersonMovieCredits(actorId).then(credits => ({
            results: [...new Map((credits.cast || [])
              .filter(movie => movie.media_type === 'movie' && movie.id && movie.title)
              .map(movie => [movie.id, movie]))
              .values()]
              .sort((a, b) => (b.popularity || 0) - (a.popularity || 0))
              .slice((pageNumber - 1) * 20, pageNumber * 20)
          }))
        : search
        ? tmdb.searchMovies(search, pageNumber)
        : tmdb.getTrendingMovies(pageNumber),
      tmdb.getMovieGenres()
    ]);

    const names = new Map(
      catalogue.genres.map(item => [item.id, item.name])
    );

    const movies = page.results
      .slice(0, 20)
      .map(movie => formatMovie(movie, names))
      .filter(movie =>
        !genre || movie.genre.toLowerCase().split(', ').includes(genre)
      );

    res.json(await addRatings(movies));
  } catch (error) {
    next(error);
  }
}

async function searchActors(req, res, next) {
  try {
    const search = String(req.query.search || '').trim();
    if (!search) return res.json([]);
    const result = await tmdb.searchPeople(search);
    res.json((result.results || [])
      .filter(person => person.id && person.name)
      .slice(0, 10)
      .map(person => ({ id: person.id, name: person.name, known_for_department: person.known_for_department })));
  } catch (error) {
    next(error);
  }
}


async function getMovieById(req, res, next) {
  try {
    const movie = await tmdb.getMovieDetails(req.params.id);

    const [result] = await addRatings([
      formatMovie(movie, new Map())
    ]);

    res.json(result);
  } catch (error) {
    next(error);
  }
}

export { getMovies, getMovieById, searchActors };
