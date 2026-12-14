const BASE = 'https://api.themoviedb.org/3';
const KEY = import.meta.env.VITE_TMDB_API_KEY;

export const img = (path, size = 'w500') =>
  path ? `https://image.tmdb.org/t/p/${size}${path}` : '';

async function get(path, params = {}) {
  if (!KEY) throw new Error('API key belum diisi. Buat file .env dari .env.example.');
  const q = new URLSearchParams({ api_key: KEY, language: 'id-ID', ...params });
  const res = await fetch(`${BASE}${path}?${q}`);
  if (!res.ok) throw new Error(`Gagal memuat data (kode ${res.status}).`);
  return res.json();
}

export const getPopular = (page = 1) => get('/movie/popular', { page });
export const searchMovies = (query, page = 1) => get('/search/movie', { query, page });
export const getDetail = (id) => get(`/movie/${id}`, { append_to_response: 'credits,videos' });
