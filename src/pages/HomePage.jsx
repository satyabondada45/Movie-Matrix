import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { fetchTrending, fetchPopular, fetchTopRated, searchMovies } from '../utils/tmdb';
import MovieCard from '../components/MovieCard';

export default function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState(initialQuery);
  const [activeCategory, setActiveCategory] = useState('trending'); // 'trending' | 'popular' | 'top_rated'
  const [isSearching, setIsSearching] = useState(Boolean(initialQuery));
  const [currentQuery, setCurrentQuery] = useState(initialQuery);

  // Load movies based on category or query
  useEffect(() => {
    const q = searchParams.get('q');
    if (q) {
      setSearch(q);
      executeSearch(q);
    } else {
      setIsSearching(false);
      setCurrentQuery('');
      loadCategoryMovies(activeCategory);
    }
  }, [searchParams, activeCategory]);

  async function loadCategoryMovies(category) {
    setLoading(true);
    setError('');
    try {
      let data;
      if (category === 'popular') {
        data = await fetchPopular();
      } else if (category === 'top_rated') {
        data = await fetchTopRated();
      } else {
        data = await fetchTrending('week');
      }

      const results = Array.isArray(data?.results) ? data.results : [];
      setMovies(results.slice(0, 18));
    } catch (err) {
      console.error('Failed to load movies:', err);
      setError(err instanceof Error ? err.message : 'Unable to load movies right now.');
      setMovies([]);
    } finally {
      setLoading(false);
    }
  }

  async function executeSearch(queryTerm) {
    if (!queryTerm || !queryTerm.trim()) return;
    const term = queryTerm.trim();
    setLoading(true);
    setError('');
    setIsSearching(true);
    setCurrentQuery(term);

    try {
      const data = await searchMovies(term);
      const results = Array.isArray(data?.results) ? data.results : [];
      setMovies(results);
    } catch (err) {
      console.error('Search error:', err);
      setError(err instanceof Error ? err.message : 'Unable to load search results.');
      setMovies([]);
    } finally {
      setLoading(false);
    }
  }

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!search.trim()) {
      setError('Please enter a movie name');
      return;
    }
    setSearchParams({ q: search.trim() });
  };

  const handleClearSearch = () => {
    setSearch('');
    setSearchParams({});
    setIsSearching(false);
    setCurrentQuery('');
    loadCategoryMovies(activeCategory);
  };

  const handleCategoryChange = (category) => {
    if (isSearching) {
      setSearch('');
      setSearchParams({});
    }
    setActiveCategory(category);
  };

  // Section heading title
  let sectionTitle = 'Trending Movies';
  if (isSearching) {
    sectionTitle = `Search Results for "${currentQuery}"`;
  } else if (activeCategory === 'popular') {
    sectionTitle = 'Popular Movies';
  } else if (activeCategory === 'top_rated') {
    sectionTitle = 'Top Rated Movies';
  }

  return (
    <div className="home-page-container">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-badge-pill">
          <span className="pulsing-dot"></span>
          <span>Next-Gen Cinema Discovery</span>
        </div>

        <h1 className="title">
          Movie <span>Matrix</span>
        </h1>

        <p className="hero-tagline">Discover. Watch. Enjoy.</p>
        <p className="subtitle">
          Explore trending blockbusters, discover hidden cinematic gems, and watch official trailers directly.
        </p>

        {/* Hero Search Box */}
        <form onSubmit={handleSearchSubmit} className="search-box">
          <div className="search-input-wrapper">
            <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>

            <input
              type="text"
              placeholder="Search movies by title, director or actor..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search movies"
            />

            {search && (
              <button
                type="button"
                className="search-clear-btn"
                onClick={handleClearSearch}
                title="Clear search"
                aria-label="Clear search input"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            )}
          </div>

          <button type="submit" className="search-submit-btn">
            Search
          </button>
        </form>

        {/* Category Pills Navigation (When not searching) */}
        {!isSearching && (
          <div className="category-pills-bar">
            <button
              className={`category-pill ${activeCategory === 'trending' ? 'active' : ''}`}
              onClick={() => handleCategoryChange('trending')}
            >
              🔥 Trending This Week
            </button>
            <button
              className={`category-pill ${activeCategory === 'popular' ? 'active' : ''}`}
              onClick={() => handleCategoryChange('popular')}
            >
              ⭐ Popular Now
            </button>
            <button
              className={`category-pill ${activeCategory === 'top_rated' ? 'active' : ''}`}
              onClick={() => handleCategoryChange('top_rated')}
            >
              🏆 Top Rated
            </button>
          </div>
        )}
      </section>

      {/* Section Header */}
      {!loading && (
        <section className="section-header">
          <div className="section-title-wrap">
            <h2 className="section-title">{sectionTitle}</h2>
            {movies.length > 0 && (
              <span className="count-badge">
                {movies.length} {movies.length === 1 ? 'Movie' : 'Movies'}
              </span>
            )}
          </div>

          <div className="section-controls">
            {isSearching ? (
              <button className="back-btn" onClick={handleClearSearch}>
                ← Back to Trending
              </button>
            ) : (
              <span className="live-status-indicator">● Updated Live</span>
            )}
          </div>
        </section>
      )}

      <div className="section-divider"></div>

      {/* Loading Skeletons */}
      {loading && (
        <div className="skeleton-grid" aria-label="Loading movies">
          {Array.from({ length: 12 }).map((_, idx) => (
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

      {/* Error State */}
      {!loading && error && (
        <div className="status-box">
          <div className="status-icon-wrap">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>
          <h3 className="status-title">{error}</h3>
          <p className="status-desc">
            {isSearching
              ? 'Check your spelling or try searching for another movie title.'
              : 'Unable to connect to the movie database right now.'}
          </p>
          <button className="status-action-btn" onClick={handleClearSearch}>
            {isSearching ? 'View Trending Movies' : 'Try Again'}
          </button>
        </div>
      )}

      {/* Empty State (Successful request with zero movies) */}
      {!loading && !error && movies.length === 0 && (
        <div className="status-box">
          <h3 className="status-title">No trending movies found.</h3>
          <p className="status-desc">
            {isSearching
              ? `No movies found matching "${currentQuery}". Try another search term.`
              : 'Please check back later or try selecting another category.'}
          </p>
          <button className="status-action-btn" onClick={handleClearSearch}>
            {isSearching ? 'Back to Trending' : 'Refresh'}
          </button>
        </div>
      )}

      {/* Movie Grid */}
      {/* CRITICAL FIX: Single-movie class prevents stretching & centers */}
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
