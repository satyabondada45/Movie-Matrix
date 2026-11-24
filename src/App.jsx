import { Routes, Route, Navigate } from 'react-router-dom';
import { MovieProvider } from './context/MovieContext';
import HomePage from './pages/HomePage';
import MovieDetails from './components/MovieDetails';
import CollectionPage from './pages/CollectionPage';

function App() {
  return (
    <MovieProvider>
      <div className="app-layout">
        {/* Main Content Area */}
        <main className="main-content-wrapper">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/movies" element={<CollectionPage type="movies" />} />
            <Route path="/top-rated" element={<CollectionPage type="top_rated" />} />
            <Route path="/favorites" element={<CollectionPage type="favorites" />} />
            <Route path="/watchlist" element={<CollectionPage type="watchlist" />} />
            <Route path="/movie/:id" element={<MovieDetails />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        {/* Futuristic Footer */}
        <footer className="app-footer">
          <div className="footer-content">
            <div className="footer-brand">
              <img src="/movie-matrix-logo.svg" alt="Movie Matrix Logo" className="footer-logo" />
              <span className="footer-brand-name">
                Movie <span>Matrix</span>
              </span>
            </div>
            <p className="footer-tagline">
              Next-generation cinematic discovery platform. Official trailers and real-time movie insights.
            </p>
            <div className="footer-divider"></div>
            <div className="footer-bottom">
              <p>© {new Date().getFullYear()} Movie Matrix. All rights reserved.</p>
              <p className="footer-credits">Powered by TMDB API & YouTube.</p>
            </div>
          </div>
        </footer>
      </div>
    </MovieProvider>
  );
}

export default App;
