import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchPopular, fetchTopRated } from '../utils/tmdb';
import { useMovieContext } from '../context/MovieContext';
import MovieCard from '../components/MovieCard';

export default function CollectionPage({ type }) {
  // type can be 'movies' | 'top_rated' | 'favorites' | 'watchlist'
  const { favorites, watchlist } = useMovieContext();
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(type === 'movies' || type === 'top_rated');
  const [error, setError] = useState('');

  useEffect(() => {
    window.scrollTo(0, 0);

    if (type === 'favorites') {
      setMovies(favorites);
      setLoading(false);
    } else if (type === 'watchlist') {
      setMovies(watchlist);
      setLoading(false);
    } else if (type === 'movies') {
      loadPopular();
    } else if (type === 'top_rated') {
      loadTopRated();
    }
  }, [type, favorites, watchlist]);

  async function loadPopular() {
    setLoading(true);
    setError('');
    try {
      const data = await fetchPopular();
      setMovies(data.results || []);
    } catch (err) {
      console.error(err);
      setError('Unable to load popular movies right now.');
    } finally {
      setLoading(false);
    }
  }

  async function loadTopRated() {
    setLoading(true);
    setError('');
    try {
      const data = await fetchTopRated();
      setMovies(data.results || []);
    } catch (err) {
      console.error(err);
      setError('Unable to load top rated movies right now.');
    } finally {
      setLoading(false);
    }
  }

  let title = 'Explore Movies';
  let subtitle = 'Browse our extensive catalog of cinema and streaming hits.';
  let emptyMsg = 'No movies found.';

  if (type === 'favorites') {
    title = 'My Favorites';
    subtitle = 'Your personally curated collection of favorite cinematic masterpieces.';
    emptyMsg = 'You have not added any movies to your favorites yet.';
  } else if (type === 'watchlist') {
    title = 'My Watchlist';
    subtitle = 'Movies saved to watch next. Never miss a blockbuster or recommendation.';
    emptyMsg = 'Your watchlist is empty. Save movies to watch them later.';
  } else if (type === 'movies') {
    title = 'Popular Movies';
    subtitle = 'The most watched and trending releases across global box offices.';
  } else if (type === 'top_rated') {
    title = 'Top Rated Movies';
    subtitle = 'Critically acclaimed films with the highest viewer ratings of all time.';
  }

  return (
    <div className="collection-page-container">
      <div className="collection-header">
        <h1 className="collection-title">{title}</h1>
        <p className="collection-subtitle">{subtitle}</p>
      </div>

      <div className="section-header">
        <div className="section-title-wrap">
          <h2 className="section-title">Collection</h2>
          <span className="count-badge">
            {movies.length} {movies.length === 1 ? 'Movie' : 'Movies'}
          </span>
        </div>
      </div>
      <div className="section-divider"></div>

      {loading && (
        <div className="skeleton-grid">
          {Array.from({ length: 10 }).map((_, idx) => (
            <div className="skeleton-card" key={idx}>
              <div className="skeleton-poster"></div>
              <div className="skeleton-info">
                <div className="skeleton-line title"></div>
                <div className="skeleton-line meta"></div>
                <div className="skeleton-line desc"></div>
                <div className="skeleton-line btn"></div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="status-box">
          <h3 className="status-title">{error}</h3>
          <button className="status-action-btn" onClick={() => (type === 'movies' ? loadPopular() : loadTopRated())}>
            Try Again
          </button>
        </div>
      )}

      {!loading && !error && movies.length === 0 && (
        <div className="status-box empty-collection">
          <div className="status-icon-wrap">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="2" width="20" height="20" rx="3" />
              <path d="M7 2v20M17 2v20M2 12h20" />
            </svg>
          </div>
          <h3 className="status-title">{emptyMsg}</h3>
          <p className="status-desc">
            Explore the home page or browse popular releases to discover great films!
          </p>
          <Link to="/" className="status-action-btn" style={{ textDecoration: 'none', display: 'inline-block' }}>
            Discover Movies
          </Link>
        </div>
      )}

      {!loading && !error && movies.length > 0 && (
        <div className={`movie-container ${movies.length === 1 ? 'single-movie' : ''}`}>
          {movies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      )}
    </div>
  );
}

