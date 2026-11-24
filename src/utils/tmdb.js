const API_KEY = import.meta.env.VITE_TMDB_KEY || import.meta.env.VITE_TMDB_API_KEY || import.meta.env.VITE_API_KEY;
const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';

function checkApiKey() {
  if (!API_KEY) {
    throw new Error(
      'Movie API key is missing. Set VITE_TMDB_KEY, VITE_TMDB_API_KEY, or VITE_API_KEY in the project-root .env file.'
    );
  }
}

export const GENRE_MAP = {
  28: "Action",
  12: "Adventure",
  16: "Animation",
  35: "Comedy",
  80: "Crime",
  99: "Documentary",
  18: "Drama",
  10751: "Family",
  14: "Fantasy",
  36: "History",
  27: "Horror",
  10402: "Music",
  9648: "Mystery",
  10749: "Romance",
  878: "Sci-Fi",
  10770: "TV Movie",
  53: "Thriller",
  10752: "War",
  37: "Western"
};

export const getImageUrl = (path, size = 'w500') => {
  if (!path) return null;
  return `${IMAGE_BASE_URL}/${size}${path}`;
};

export const getBackdropUrl = (path, size = 'original') => {
  if (!path) return null;
  return `${IMAGE_BASE_URL}/${size}${path}`;
};

export const formatRuntime = (minutes) => {
  if (!minutes || minutes <= 0) return null;
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
};

export const formatCurrency = (amount) => {
  if (!amount || amount <= 0) return null;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  }).format(amount);
};

export const formatYear = (dateStr) => {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const year = dateStr.split('-')[0];
  return year && year.length === 4 ? year : null;
};

export const formatRating = (voteAverage) => {
  if (!voteAverage || typeof voteAverage !== 'number' || voteAverage <= 0) return null;
  return Number(voteAverage).toFixed(1);
};

export const getRatingStars = (voteAverage) => {
  if (!voteAverage || typeof voteAverage !== 'number' || voteAverage <= 0) return null;
  const starCount = Math.min(5, Math.max(0, Math.round(voteAverage / 2)));
  return '★'.repeat(starCount) + '☆'.repeat(5 - starCount);
};

export async function fetchTrending(timeWindow = 'week') {
  checkApiKey();
  const res = await fetch(`${BASE_URL}/trending/movie/${timeWindow}?api_key=${API_KEY}`);
  if (!res.ok) throw new Error(`Movie API request failed: ${res.status}`);
  return res.json();
}

export async function fetchPopular() {
  checkApiKey();
  const res = await fetch(`${BASE_URL}/movie/popular?api_key=${API_KEY}`);
  if (!res.ok) throw new Error(`Movie API request failed: ${res.status}`);
  return res.json();
}

export async function fetchTopRated() {
  checkApiKey();
  const res = await fetch(`${BASE_URL}/movie/top_rated?api_key=${API_KEY}`);
  if (!res.ok) throw new Error(`Movie API request failed: ${res.status}`);
  return res.json();
}

export async function searchMovies(query) {
  if (!query || !query.trim()) return { results: [] };
  checkApiKey();
  const res = await fetch(`${BASE_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(query.trim())}`);
  if (!res.ok) throw new Error(`Movie API request failed: ${res.status}`);
  return res.json();
}

export async function fetchMovieDetails(id) {
  checkApiKey();
  const res = await fetch(
    `${BASE_URL}/movie/${id}?api_key=${API_KEY}&append_to_response=credits,videos,recommendations`
  );
  if (!res.ok) throw new Error(`Movie API request failed: ${res.status}`);
  return res.json();
}

export function extractBestTrailer(videos) {
  if (!videos || !Array.isArray(videos.results) || videos.results.length === 0) {
    return null;
  }

  const youtubeVideos = videos.results.filter(
    (v) => v.site === 'YouTube' && v.key
  );

  if (youtubeVideos.length === 0) return null;

  // 1. Highest priority: official trailer with "official" in title
  const officialNamed = youtubeVideos.find(
    (v) => v.type === 'Trailer' && v.name && v.name.toLowerCase().includes('official')
  );
  if (officialNamed) return officialNamed;

  // 2. Second priority: any trailer
  const anyTrailer = youtubeVideos.find((v) => v.type === 'Trailer');
  if (anyTrailer) return anyTrailer;

  // 3. Third priority: teaser
  const anyTeaser = youtubeVideos.find((v) => v.type === 'Teaser');
  if (anyTeaser) return anyTeaser;

  // 4. Fallback: first available youtube video
  return youtubeVideos[0];
}
