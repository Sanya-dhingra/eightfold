import React from 'react';
import { getImageUrl } from '../utils/api';
import './MovieCard.css';

const MovieCard = ({ movie, onToggleWishlist, isInWishlist, onClick }) => {
  const imageUrl = getImageUrl(movie.poster_path);

  const year = movie.release_date ? new Date(movie.release_date).getFullYear() : 'N/A';
  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A';

  const handleWishlistClick = (e) => {
    e.stopPropagation();
    onToggleWishlist(movie);
  };

  const handleCardClick = () => {
    onClick(movie);
  };

  return (
    <div className="movie-card" onClick={handleCardClick}>
      <div className="movie-card-image-container">
        <button 
          className={`wishlist-toggle-btn ${isInWishlist ? 'in-wishlist' : ''}`}
          onClick={handleWishlistClick}
          aria-label={isInWishlist ? 'Remove from watchlist' : 'Add to watchlist'}
        >
          {isInWishlist ? '❤️' : '🤍'}
        </button>
        <img 
          src={imageUrl} 
          alt={movie.title}
          className="movie-card-image"
        />
        <div className="movie-card-overlay">
          <p className="movie-card-overview">
            {movie.overview || 'No description available.'}
          </p>
        </div>
      </div>
      <div className="movie-card-content">
        <h3 className="movie-card-title">{movie.title}</h3>
        <div className="movie-card-info">
          <span className="movie-card-year">{year}</span>
          <span className="movie-card-rating">
            ⭐ {rating}
          </span>
        </div>
      </div>
    </div>
  );
};

export default MovieCard;

