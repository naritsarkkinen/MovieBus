const BASE_URL = 'https://api.themoviedb.org/3';

async function request(path, params = {}) {
  const url = new URL(BASE_URL + path);
  url.search = new URLSearchParams(params);
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${process.env.TMDB_READ_TOKEN}`, accept: 'application/json' },
    signal: AbortSignal.timeout(4500)
  });
  if (!response.ok) {
    const missing = response.status === 404;
    throw Object.assign(new Error(missing ? 'Movie not found.' : 'TMDB request failed.'), {
      status: missing ? 404 : 502
    });
  }
  return response.json();
}

const searchMovies = (query, page = 1) => request('/search/movie', {
  query,
  page,
  include_adult: false,
  language: 'en-US'
});
const searchPeople = (query, page = 1) => request('/search/person', {
  query,
  page,
  include_adult: false,
  language: 'en-US'
});
const getPersonMovieCredits = id => request('/person/' + encodeURIComponent(id) + '/combined_credits', {
  language: 'en-US'
});
const getTrendingMovies = (page = 1) => request('/trending/movie/week', {
  page,
  language: 'en-US'
});
const getMovieDetails = id => request('/movie/' + encodeURIComponent(id));
const getMovieGenres = () => request('/genre/movie/list');

export { searchMovies, searchPeople, getPersonMovieCredits, getTrendingMovies, getMovieDetails, getMovieGenres };
