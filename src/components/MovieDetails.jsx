import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  fetchMovieDetails,
  getImageUrl,
  getBackdropUrl,
  formatRuntime,
  formatCurrency,
  formatRating,
  formatYear,
  extractBestTrailer
} from '../utils/tmdb';
import { useMovieContext } from '../context/MovieContext';
import MovieCard from './MovieCard';

export default function MovieDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isFavorite, toggleFavorite, isWatchlist, toggleWatchlist, showToast } = useMovieContext();

  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAllCast, setShowAllCast] = useState(false);
  const trailerRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    setLoading(true);
    setError('');

    async function loadMovie() {
      try {
        const data = await fetchMovieDetails(id);
        setMovie(data);
      } catch (err) {
        console.error('Failed to load movie details:', err);
        setError('Unable to load movie details. Please try again.');
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      loadMovie();
    }
  }, [id]);

  const scrollToTrailer = () => {
    if (trailerRef.current) {
      trailerRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      showToast('Movie link copied to clipboard!');
    } else {
      showToast('Sharing current URL');
    }
  };

  // Loading skeleton state
  if (loading) {
    return (
      <div className="movie-details-page">
        <div className="details-hero-skeleton">
          <div className="details-skeleton-container">
            <div className="details-skeleton-poster"></div>
            <div className="details-skeleton-info">
              <div className="skeleton-line title" style={{ height: '36px', width: '70%' }}></div>
              <div className="skeleton-line meta" style={{ height: '20px', width: '40%' }}></div>
              <div className="skeleton-line desc" style={{ height: '14px', width: '90%' }}></div>
              <div className="skeleton-line desc" style={{ height: '14px', width: '85%' }}></div>
              <div className="skeleton-line desc" style={{ height: '14px', width: '60%' }}></div>
              <div className="skeleton-line btn" style={{ height: '48px', width: '220px' }}></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !movie) {
    return (
      <div className="movie-details-page">
        <div className="status-box">
          <div className="status-icon-wrap">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>
          <h2 className="status-title">{error || 'Movie not found'}</h2>
          <p className="status-desc">The requested movie could not be found or loaded.</p>
          <button className="status-action-btn" onClick={() => navigate('/')}>
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  const posterUrl = getImageUrl(movie.poster_path, 'w500');
  const backdropUrl = getBackdropUrl(movie.backdrop_path, 'original');
  const rating = formatRating(movie.vote_average);
  const year = formatYear(movie.release_date);
  const runtime = formatRuntime(movie.runtime);
  const bestTrailer = extractBestTrailer(movie.videos);
  const castList = movie.credits?.cast || [];
  const displayedCast = showAllCast ? castList.slice(0, 24) : castList.slice(0, 8);
  const recommendations = (movie.recommendations?.results || []).slice(0, 6);

  const favorited = isFavorite(movie.id);
  const inWatchlist = isWatchlist(movie.id);

  return (
    <div className="movie-details-page">
      {/* Hero Backdrop with Dark Cinematic Gradient Overlay */}
      <div className="details-hero-section">
        {backdropUrl && (
          <div
            className="details-backdrop-bg"
            style={{ backgroundImage: `url(${backdropUrl})` }}
          />
        )}
        <div className="details-backdrop-overlay" />

        <div className="details-hero-content">
          {/* Back Navigation Breadcrumb */}
          <div className="details-breadcrumb">
            <Link to="/" className="breadcrumb-link">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                <line x1="19" y1="12" x2="5" y2="12" />
                <polyline points="12 19 5 12 12 5" />
              </svg>
              <span>Back to Movies</span>
            </Link>
          </div>

          <div className="details-main-grid">
            {/* Left: Poster */}
            <div className="details-poster-col">
              <div className="details-poster-wrapper">
                {posterUrl ? (
                  <img
                    src={posterUrl}
                    alt={movie.title}
                    className="details-poster-img"
                  />
                ) : (
                  <div className="details-poster-fallback">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="48" height="48">
                      <rect x="2" y="2" width="20" height="20" rx="3" />
                      <path d="M7 2v20M17 2v20M2 12h20M2 7h5M2 17h5M17 17h5M17 7h5" />
                    </svg>
                    <span>No Poster Available</span>
                  </div>
                )}
              </div>
            </div>

            {/* Right: Movie Info & Metadata */}
            <div className="details-info-col">
              <h1 className="details-title">{movie.title}</h1>

              {movie.original_title && movie.original_title !== movie.title && (
                <p className="details-original-title">
                  Original Title: <em>{movie.original_title}</em>
                </p>
              )}

              {movie.tagline && (
                <p className="details-tagline">"{movie.tagline}"</p>
              )}

              {/* Badges / Rating / Meta Row */}
              <div className="details-meta-row">
                {rating && (
                  <div className="details-rating-badge" title={`${movie.vote_count || 0} votes`}>
                    <span className="star-icon">★</span>
                    <span className="score">{rating}</span>
                    <span className="max-score">/10</span>
                  </div>
                )}

                {year && <span className="meta-pill">{year}</span>}
                {runtime && <span className="meta-pill">{runtime}</span>}
                {movie.status && <span className="meta-pill status">{movie.status}</span>}
              </div>

              {/* Genre Badges */}
              {Array.isArray(movie.genres) && movie.genres.length > 0 && (
                <div className="details-genres-list">
                  {movie.genres.map((g) => (
                    <span key={g.id} className="genre-tag">
                      {g.name}
                    </span>
                  ))}
                </div>
              )}

              {/* Description / Synopsis */}
              {movie.overview && (
                <div className="details-synopsis">
                  <h3>Overview</h3>
                  <p>{movie.overview}</p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="details-actions-bar">
                {bestTrailer && (
                  <button className="action-btn primary-watch" onClick={scrollToTrailer}>
                    <svg viewBox="0 0 24 24" fill="currentColor">
                      <polygon points="5 3 19 12 5 21 5 3" />
                    </svg>
                    <span>Watch Trailer</span>
                  </button>
                )}

                <button
                  className={`action-btn secondary-btn ${favorited ? 'active' : ''}`}
                  onClick={() => toggleFavorite(movie)}
                >
                  <svg viewBox="0 0 24 24" fill={favorited ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                  </svg>
                  <span>{favorited ? 'In Favorites' : 'Add to Favorites'}</span>
                </button>

                <button
                  className={`action-btn secondary-btn ${inWatchlist ? 'active' : ''}`}
                  onClick={() => toggleWatchlist(movie)}
                >
                  <svg viewBox="0 0 24 24" fill={inWatchlist ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
                    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                  </svg>
                  <span>{inWatchlist ? 'In Watchlist' : 'Add to Watchlist'}</span>
                </button>

                <button className="action-btn icon-only-btn" onClick={handleShare} title="Share Movie">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
                    <polyline points="16 6 12 2 8 6" />
                    <line x1="12" y1="2" x2="12" y2="15" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="details-body-container">
        {/* Embedded YouTube Trailer Section (Requirement 14 & 15) */}
        <section className="trailer-section" ref={trailerRef}>
          <div className="section-title-wrap">
            <h2 className="section-title">
              Official <span>Trailer</span>
            </h2>
            {bestTrailer && (
              <span className="trailer-name-badge">{bestTrailer.name}</span>
            )}
          </div>
          <div className="section-divider"></div>

          {bestTrailer ? (
            <div className="trailer-wrapper">
              <iframe
                src={`https://www.youtube.com/embed/${bestTrailer.key}?rel=0&modestbranding=1`}
                title={`${movie.title} Official Trailer`}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="trailer-iframe"
              ></iframe>
            </div>
          ) : (
            <div className="trailer-unavailable-box">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="trailer-unavail-icon">
                <circle cx="12" cy="12" r="10" />
                <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
              </svg>
              <h3>Trailer unavailable for this movie.</h3>
              <p>No official streaming video is currently provided by the movie database.</p>
            </div>
          )}
        </section>

        {/* Cast Section (Requirement 13) */}
        {castList.length > 0 && (
          <section className="cast-section">
            <div className="section-header">
              <div className="section-title-wrap">
                <h2 className="section-title">
                  Top <span>Cast</span>
                </h2>
                <span className="count-badge">{castList.length} Actors</span>
              </div>
              {castList.length > 8 && (
                <button
                  className="cast-toggle-btn"
                  onClick={() => setShowAllCast(!showAllCast)}
                >
                  {showAllCast ? 'Show Less' : `View All Cast (${castList.length}) →`}
                </button>
              )}
            </div>
            <div className="section-divider"></div>

            <div className="cast-grid">
              {displayedCast.map((actor) => (
                <div className="cast-card" key={actor.cast_id || actor.id}>
                  <div className="cast-photo-wrapper">
                    {actor.profile_path ? (
                      <img
                        loading="lazy"
                        src={getImageUrl(actor.profile_path, 'w185')}
                        alt={actor.name}
                        className="cast-photo"
                      />
                    ) : (
                      <div className="cast-photo-fallback">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                          <circle cx="12" cy="7" r="4" />
                        </svg>
                      </div>
                    )}
                  </div>
                  <div className="cast-info">
                    <p className="actor-name">{actor.name}</p>
                    {actor.character && (
                      <p className="character-name">{actor.character}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Movie Information Grid Section */}
        <section className="movie-info-section">
          <div className="section-title-wrap">
            <h2 className="section-title">
              Movie <span>Information</span>
            </h2>
          </div>
          <div className="section-divider"></div>

          <div className="info-table-grid">
            <div className="info-item">
              <span className="info-label">Release Date</span>
              <span className="info-val">{movie.release_date || 'N/A'}</span>
            </div>

            <div className="info-item">
              <span className="info-label">Runtime</span>
              <span className="info-val">{runtime || 'N/A'}</span>
            </div>

            <div className="info-item">
              <span className="info-label">Status</span>
              <span className="info-val">{movie.status || 'Released'}</span>
            </div>

            <div className="info-item">
              <span className="info-label">Original Language</span>
              <span className="info-val">{movie.original_language?.toUpperCase() || 'EN'}</span>
            </div>

            {movie.budget > 0 && (
              <div className="info-item">
                <span className="info-label">Budget</span>
                <span className="info-val">{formatCurrency(movie.budget)}</span>
              </div>
            )}

            {movie.revenue > 0 && (
              <div className="info-item">
                <span className="info-label">Revenue</span>
                <span className="info-val">{formatCurrency(movie.revenue)}</span>
              </div>
            )}

            {Array.isArray(movie.production_companies) && movie.production_companies.length > 0 && (
              <div className="info-item full-width">
                <span className="info-label">Production</span>
                <span className="info-val">
                  {movie.production_companies.map((c) => c.name).join(', ')}
                </span>
              </div>
            )}
          </div>
        </section>

        {/* Recommendations / Similar Movies */}
        {recommendations.length > 0 && (
          <section className="recommendations-section">
            <div className="section-title-wrap">
              <h2 className="section-title">
                More Like <span>This</span>
              </h2>
            </div>
            <div className="section-divider"></div>

            <div className="movie-container">
              {recommendations.map((rec) => (
                <MovieCard key={rec.id} movie={rec} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

