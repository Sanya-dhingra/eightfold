import React, { useState, useEffect } from 'react';
import { fetchMovieDetails, fetchMovieCredits, getImageUrl, getBackdropUrl, IMAGE_SIZES } from '../utils/api';
import './MovieDetails.css';

const MovieDetails = ({ movie, onClose, onToggleWishlist, isInWishlist }) => {
  const [details, setDetails] = useState(null);
  const [credits, setCredits] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMovieDetails();
    // Prevent body scroll when modal is open
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [movie.id]);

  const loadMovieDetails = async () => {
    try {
      setLoading(true);
      
      // Fetch both details and credits in parallel
      const [detailsData, creditsData] = await Promise.all([
        fetchMovieDetails(movie.id),
        fetchMovieCredits(movie.id)
      ]);
      
      setDetails(detailsData);
      setCredits(creditsData);
    } catch (error) {
      console.error('Error fetching movie details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const imageUrl = getImageUrl(movie.poster_path);
  const backdropUrl = getBackdropUrl(details?.backdrop_path);

  if (loading) {
    return (
      <div className="movie-details-overlay" onClick={handleBackdropClick}>
        <div className="movie-details-modal">
          <div className="loading">
            <div className="spinner"></div>
            <p>Loading movie details...</p>
          </div>
        </div>
      </div>
    );
  }

  const director = credits?.crew?.find(person => person.job === 'Director');
  const producer = credits?.crew?.find(person => person.job === 'Producer');
  const writers = credits?.crew?.filter(person => 
    person.job === 'Screenplay' || person.job === 'Writer'
  ).slice(0, 3);
  const cast = credits?.cast?.slice(0, 10) || [];

  const year = details?.release_date ? new Date(details.release_date).getFullYear() : 'N/A';
  const runtime = details?.runtime ? `${Math.floor(details.runtime / 60)}h ${details.runtime % 60}m` : 'N/A';
  const rating = details?.vote_average ? details.vote_average.toFixed(1) : 'N/A';

  return (
    <div className="movie-details-overlay" onClick={handleBackdropClick}>
      <div className="movie-details-modal">
        <button className="close-btn" onClick={onClose}>✕</button>
        
        {backdropUrl && (
          <div 
            className="movie-details-backdrop"
            style={{ backgroundImage: `url(${backdropUrl})` }}
          >
            <div className="backdrop-overlay"></div>
          </div>
        )}

        <div className="movie-details-content">
          <div className="movie-details-header">
            <img src={imageUrl} alt={movie.title} className="movie-details-poster" />
            
            <div className="movie-details-info">
              <h1 className="movie-details-title">{details?.title || movie.title}</h1>
              
              <div className="movie-details-meta">
                <span className="meta-item">{year}</span>
                <span className="meta-separator">•</span>
                <span className="meta-item">{runtime}</span>
                <span className="meta-separator">•</span>
                <span className="meta-item rating">⭐ {rating}</span>
              </div>

              {details?.genres && details.genres.length > 0 && (
                <div className="movie-genres">
                  {details.genres.map(genre => (
                    <span key={genre.id} className="genre-tag">{genre.name}</span>
                  ))}
                </div>
              )}

              <button 
                className={`watchlist-btn-details ${isInWishlist ? 'in-wishlist' : ''}`}
                onClick={() => onToggleWishlist(movie)}
              >
                {isInWishlist ? '❤️ Remove from Watchlist' : '🤍 Add to Watchlist'}
              </button>

              {details?.tagline && (
                <p className="movie-tagline">"{details.tagline}"</p>
              )}

              <div className="movie-overview">
                <h3>Overview</h3>
                <p>{details?.overview || movie.overview || 'No overview available.'}</p>
              </div>
            </div>
          </div>

          <div className="movie-details-sections">
            {/* Crew Section */}
            <div className="details-section">
              <h3>Crew</h3>
              <div className="crew-list">
                {director && (
                  <div className="crew-item">
                    <strong>Director:</strong> {director.name}
                  </div>
                )}
                {producer && (
                  <div className="crew-item">
                    <strong>Producer:</strong> {producer.name}
                  </div>
                )}
                {writers.length > 0 && (
                  <div className="crew-item">
                    <strong>Writer{writers.length > 1 ? 's' : ''}:</strong> {writers.map(w => w.name).join(', ')}
                  </div>
                )}
              </div>
            </div>

            {/* Cast Section */}
            {cast.length > 0 && (
              <div className="details-section">
                <h3>Cast</h3>
                <div className="cast-grid">
                  {cast.map(person => (
                    <div key={person.id} className="cast-card">
                      {person.profile_path ? (
                        <img 
                          src={getImageUrl(person.profile_path, IMAGE_SIZES.POSTER_SMALL)}
                          alt={person.name}
                          className="cast-photo"
                        />
                      ) : (
                        <div className="cast-photo-placeholder">
                          👤
                        </div>
                      )}
                      <div className="cast-info">
                        <p className="cast-name">{person.name}</p>
                        <p className="cast-character">{person.character}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Additional Info */}
            <div className="details-section">
              <h3>Additional Information</h3>
              <div className="additional-info">
                {details?.budget > 0 && (
                  <div className="info-item">
                    <strong>Budget:</strong> ${(details.budget / 1000000).toFixed(1)}M
                  </div>
                )}
                {details?.revenue > 0 && (
                  <div className="info-item">
                    <strong>Revenue:</strong> ${(details.revenue / 1000000).toFixed(1)}M
                  </div>
                )}
                {details?.status && (
                  <div className="info-item">
                    <strong>Status:</strong> {details.status}
                  </div>
                )}
                {details?.original_language && (
                  <div className="info-item">
                    <strong>Original Language:</strong> {details.original_language.toUpperCase()}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MovieDetails;

