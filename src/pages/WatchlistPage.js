import React from 'react';
import { useNavigate } from 'react-router-dom';
import MovieCard from '../components/MovieCard';
import '../components/MovieList.css';

const WatchlistPage = ({ watchlistMovies, onToggleWishlist, onMovieClick }) => {
  const navigate = useNavigate();

  const handleBackToBrowse = () => {
    navigate('/');
  };

  return (
    <div className="movie-list-container">
      <div className="search-results-header watchlist-header">
        <h2>❤️ My Watchlist</h2>
        <button className="clear-search-btn" onClick={handleBackToBrowse}>
          ← Back to Browse
        </button>
      </div>

      {watchlistMovies.length === 0 ? (
        <div className="no-movies">
          <p>Your watchlist is empty</p>
          <p style={{ fontSize: '0.9rem', marginTop: '0.5rem', color: '#a0aec0' }}>
            Add movies by clicking the heart icon on any movie card
          </p>
        </div>
      ) : (
        <>
          <div className="pagination-info">
            <p>
              <strong>{watchlistMovies.length}</strong> {watchlistMovies.length === 1 ? 'movie' : 'movies'} in your watchlist
            </p>
          </div>
          
          <div className="movies-grid">
            {watchlistMovies.map((movie) => (
              <MovieCard 
                key={movie.id} 
                movie={movie}
                onToggleWishlist={onToggleWishlist}
                isInWishlist={true}
                onClick={onMovieClick}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default WatchlistPage;

