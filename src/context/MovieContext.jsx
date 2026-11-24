import { createContext, useContext, useState, useEffect } from 'react';

const MovieContext = createContext();

export function MovieProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('moviematrix_theme') || 'dark';
  });

  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem('moviematrix_favorites');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [watchlist, setWatchlist] = useState(() => {
    try {
      const saved = localStorage.getItem('moviematrix_watchlist');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [toastMessage, setToastMessage] = useState('');

  // Synchronize theme with DOM documentElement
  useEffect(() => {
    if (theme === 'light') {
      document.documentElement.setAttribute('data-theme', 'light');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    localStorage.setItem('moviematrix_theme', theme);
  }, [theme]);

  // Synchronize favorites with localStorage
  useEffect(() => {
    try {
      localStorage.setItem('moviematrix_favorites', JSON.stringify(favorites));
    } catch (e) {
      console.error('Failed to save favorites:', e);
    }
  }, [favorites]);

  // Synchronize watchlist with localStorage
  useEffect(() => {
    try {
      localStorage.setItem('moviematrix_watchlist', JSON.stringify(watchlist));
    } catch (e) {
      console.error('Failed to save watchlist:', e);
    }
  }, [watchlist]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((current) => (current === msg ? '' : current));
    }, 2800);
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const isFavorite = (id) => {
    return favorites.some((m) => m.id === Number(id));
  };

  const toggleFavorite = (movie) => {
    if (!movie || !movie.id) return;
    const movieId = Number(movie.id);
    if (isFavorite(movieId)) {
      setFavorites((prev) => prev.filter((m) => m.id !== movieId));
      showToast(`Removed "${movie.title}" from Favorites`);
    } else {
      setFavorites((prev) => [
        {
          id: movie.id,
          title: movie.title,
          poster_path: movie.poster_path,
          release_date: movie.release_date,
          vote_average: movie.vote_average,
          genre_ids: movie.genre_ids || (movie.genres ? movie.genres.map((g) => g.id) : []),
          overview: movie.overview
        },
        ...prev
      ]);
      showToast(`Added "${movie.title}" to Favorites`);
    }
  };

  const isWatchlist = (id) => {
    return watchlist.some((m) => m.id === Number(id));
  };

  const toggleWatchlist = (movie) => {
    if (!movie || !movie.id) return;
    const movieId = Number(movie.id);
    if (isWatchlist(movieId)) {
      setWatchlist((prev) => prev.filter((m) => m.id !== movieId));
      showToast(`Removed "${movie.title}" from Watchlist`);
    } else {
      setWatchlist((prev) => [
        {
          id: movie.id,
          title: movie.title,
          poster_path: movie.poster_path,
          release_date: movie.release_date,
          vote_average: movie.vote_average,
          genre_ids: movie.genre_ids || (movie.genres ? movie.genres.map((g) => g.id) : []),
          overview: movie.overview
        },
        ...prev
      ]);
      showToast(`Added "${movie.title}" to Watchlist`);
    }
  };

  return (
    <MovieContext.Provider
      value={{
        theme,
        toggleTheme,
        favorites,
        watchlist,
        isFavorite,
        toggleFavorite,
        isWatchlist,
        toggleWatchlist,
        showToast,
        toastMessage
      }}
    >
      {children}
      {toastMessage && (
        <div className="app-toast" role="status" aria-live="polite">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="toast-icon">
            <path d="M20 6L9 17l-5-5" />
          </svg>
          <span>{toastMessage}</span>
        </div>
      )}
    </MovieContext.Provider>
  );
}

export function useMovieContext() {
  const context = useContext(MovieContext);
  if (!context) {
    throw new Error('useMovieContext must be used within a MovieProvider');
  }
  return context;
}

