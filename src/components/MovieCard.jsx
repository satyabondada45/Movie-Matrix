import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getImageUrl, formatYear, formatRating, GENRE_MAP } from '../utils/tmdb';
import { useMovieContext } from '../context/MovieContext';

export default function MovieCard({ movie }) {
  const navigate = useNavigate();
  const { isFavorite, toggleFavorite, isWatchlist, toggleWatchlist } = useMovieContext();
  const [imgError, setImgError] = useState(false);

  if (!movie) return null;

  const posterUrl = movie.poster_path ? getImageUrl(movie.poster_path, 'w500') : null;
  const rating = formatRating(movie.vote_average);
  const year = formatYear(movie.release_date);

  // Genre extraction
  let genreName = '';
  if (Array.isArray(movie.genre_ids) && movie.genre_ids.length > 0) {
    genreName = GENRE_MAP[movie.genre_ids[0]] || '';
  } else if (Array.isArray(movie.genres) && movie.genres.length > 0) {
    genreName = movie.genres[0].name || '';
  }

  const metaParts = [year, genreName].filter(Boolean).join(' • ');

  const handleCardClick = (e) => {
    // If user clicked one of the action buttons, don't navigate
    if (e.target.closest('.card-action-btn')) {
      return;
    }
    navigate(`/movie/${movie.id}`);
  };

  const handleFavoriteClick = (e) => {
    e.stopPropagation();
    toggleFavorite(movie);
  };

  const handleWatchlistClick = (e) => {
    e.stopPropagation();
    toggleWatchlist(movie);
  };

  const favorited = isFavorite(movie.id);
  const inWatchlist = isWatchlist(movie.id);

  return (
    <div
      className="movie-card"
      onClick={handleCardClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter') handleCardClick(e);
      }}
      aria-label={`View details for ${movie.title}`}
    >
      {/* Poster Section with 2:3 Aspect Ratio */}
      <div className="movie-poster-wrapper">
        {posterUrl && !imgError ? (
          <img
            loading="lazy"
            src={posterUrl}
            alt={movie.title || 'Movie Poster'}
            className="movie-poster"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="no-poster-fallback">
            <svg
              className="no-poster-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <rect x="2" y="2" width="20" height="20" rx="3" />
              <path d="M7 2v20M17 2v20M2 12h20M2 7h5M2 17h5M17 17h5M17 7h5" />
            </svg>
            <span className="no-poster-text">No Poster</span>
          </div>
        )}

        {/* Rating Badge */}
        {rating && (
          <div className="poster-rating-badge" title={`Rating: ${rating}/10`}>
            <span className="star-icon">★</span>
            <span>{rating}</span>
          </div>
        )}

        {/* Quick Save Buttons */}
        <div className="card-top-actions">
          <button
            className={`card-action-btn ${favorited ? 'active' : ''}`}
            onClick={handleFavoriteClick}
            title={favorited ? 'Remove from Favorites' : 'Add to Favorites'}
            aria-label={favorited ? 'Remove from Favorites' : 'Add to Favorites'}
          >
            <svg viewBox="0 0 24 24" fill={favorited ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
          </button>
          <button
            className={`card-action-btn ${inWatchlist ? 'active' : ''}`}
            onClick={handleWatchlistClick}
            title={inWatchlist ? 'Remove from Watchlist' : 'Add to Watchlist'}
            aria-label={inWatchlist ? 'Remove from Watchlist' : 'Add to Watchlist'}
          >
            <svg viewBox="0 0 24 24" fill={inWatchlist ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
            </svg>
          </button>
        </div>

        {/* Hover Overlay with View Details Callout */}
        <div className="card-hover-overlay">
          <div className="overlay-details-pill">
            <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16">
              <polygon points="5 3 19 12 5 21 5 3" />
            </svg>
            <span>View Details</span>
          </div>
        </div>
      </div>

      {/* Card Content & Metadata */}
      <div className="movie-info">
        <h3 className="movie-title" title={movie.title}>
          {movie.title}
        </h3>

        {metaParts && <p className="movie-meta">{metaParts}</p>}

        {movie.overview && (
          <p className="movie-overview" title={movie.overview}>
            {movie.overview}
          </p>
        )}

        <div className="card-footer-action">
          <span className="card-explore-link">
            Details & Trailer →
          </span>
        </div>
      </div>
    </div>
  );
}

