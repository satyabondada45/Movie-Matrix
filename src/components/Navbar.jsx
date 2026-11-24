import { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useMovieContext } from '../context/MovieContext';

export default function Navbar() {
  const { theme, toggleTheme, favorites, watchlist } = useMovieContext();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [navSearch, setNavSearch] = useState('');
  const navigate = useNavigate();

  const handleNavSearch = (e) => {
    e.preventDefault();
    if (navSearch.trim()) {
      navigate(`/?q=${encodeURIComponent(navSearch.trim())}`);
      setNavSearch('');
      setMobileMenuOpen(false);
    }
  };

  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <header className="app-navbar">
      <div className="nav-container">
        {/* Brand Logo */}
        <Link to="/" className="brand" onClick={closeMenu} title="Movie Matrix Home">
          <img
            src="/movie-matrix-logo.svg"
            alt="Movie Matrix"
            className="brand-logo-img"
          />
          <div className="brand-text">
            Movie <span>Matrix</span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="desktop-nav" aria-label="Main Navigation">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            Home
          </NavLink>
          <NavLink
            to="/movies"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            Movies
          </NavLink>
          <NavLink
            to="/top-rated"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            Top Rated
          </NavLink>
          <NavLink
            to="/favorites"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            Favorites
            {favorites.length > 0 && (
              <span className="nav-counter-badge">{favorites.length}</span>
            )}
          </NavLink>
          <NavLink
            to="/watchlist"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            Watchlist
            {watchlist.length > 0 && (
              <span className="nav-counter-badge">{watchlist.length}</span>
            )}
          </NavLink>
        </nav>

        {/* Right Section Actions */}
        <div className="nav-actions">
          {/* Quick Search */}
          <form onSubmit={handleNavSearch} className="nav-search-form">
            <svg
              className="nav-search-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              placeholder="Search..."
              value={navSearch}
              onChange={(e) => setNavSearch(e.target.value)}
              className="nav-search-input"
              aria-label="Quick search movies"
            />
          </form>

          {/* Theme Toggle Button */}
          <button
            className="theme-toggle-btn"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
          >
            {theme === 'dark' ? (
              <>
                <svg
                  className="theme-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="12" cy="12" r="5" />
                  <line x1="12" y1="1" x2="12" y2="3" />
                  <line x1="12" y1="21" x2="12" y2="23" />
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                  <line x1="1" y1="12" x2="3" y2="12" />
                  <line x1="21" y1="12" x2="23" y2="12" />
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                </svg>
                <span className="theme-btn-text">Light</span>
              </>
            ) : (
              <>
                <svg
                  className="theme-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
                <span className="theme-btn-text">Dark</span>
              </>
            )}
          </button>

          {/* User Profile Indicator */}
          <div className="nav-profile-badge" title="Movie Matrix Member">
            <div className="avatar-circle">M</div>
          </div>

          {/* Mobile Menu Hamburger Toggle */}
          <button
            className={`mobile-menu-btn ${mobileMenuOpen ? 'open' : ''}`}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle Navigation Menu"
            aria-expanded={mobileMenuOpen}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="mobile-nav-drawer">
          <form onSubmit={handleNavSearch} className="mobile-search-form">
            <input
              type="text"
              placeholder="Search any movie title..."
              value={navSearch}
              onChange={(e) => setNavSearch(e.target.value)}
              className="mobile-search-input"
            />
            <button type="submit" className="mobile-search-submit">
              Search
            </button>
          </form>

          <nav className="mobile-nav-links">
            <NavLink
              to="/"
              end
              className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
              onClick={closeMenu}
            >
              Home
            </NavLink>
            <NavLink
              to="/movies"
              className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
              onClick={closeMenu}
            >
              Popular Movies
            </NavLink>
            <NavLink
              to="/top-rated"
              className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
              onClick={closeMenu}
            >
              Top Rated Movies
            </NavLink>
            <NavLink
              to="/favorites"
              className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
              onClick={closeMenu}
            >
              Favorites
              {favorites.length > 0 && (
                <span className="nav-counter-badge">{favorites.length}</span>
              )}
            </NavLink>
            <NavLink
              to="/watchlist"
              className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
              onClick={closeMenu}
            >
              Watchlist
              {watchlist.length > 0 && (
                <span className="nav-counter-badge">{watchlist.length}</span>
              )}
            </NavLink>
          </nav>
        </div>
      )}
    </header>
  );
}

