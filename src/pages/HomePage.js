import React, { useState, useEffect } from 'react';
import MovieCard from '../components/MovieCard';
import Pagination from '../components/Pagination';
import { fetchPopularMovies } from '../utils/api';
import '../components/MovieList.css';

const HomePage = ({ onToggleWishlist, isInWishlist, onMovieClick }) => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pageInfo, setPageInfo] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    loadMovies(currentPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentPage]);

  const loadMovies = async (page) => {
    try {
      setLoading(true);
      setError(null);

      const data = await fetchPopularMovies(page);
      setMovies(data.results || []);
      
      setPageInfo({
        currentPage: data.page,
        totalPages: data.total_pages,
        totalResults: data.total_results
      });
      
    } catch (err) {
      setError(err.message);
      console.error('Error fetching movies:', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (page) => {
    if (page >= 1 && page <= (pageInfo?.totalPages || 500)) {
      setCurrentPage(page);
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading movies...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error">
        <h2>⚠️ Error</h2>
        <p>{error}</p>
        <p>Please check your internet connection and try refreshing the page.</p>
      </div>
    );
  }

  if (movies.length === 0) {
    return (
      <div className="no-movies">
        <p>No movies found</p>
      </div>
    );
  }

  return (
    <div className="movie-list-container">
      {pageInfo && (
        <div className="pagination-info">
          <p>
            Showing page <strong>{pageInfo.currentPage}</strong> of <strong>{Math.min(pageInfo.totalPages, 500)}</strong>
            {' '}({pageInfo.totalResults.toLocaleString()} total movies)
          </p>
        </div>
      )}
      
      <div className="movies-grid">
        {movies.map((movie) => (
          <MovieCard 
            key={movie.id} 
            movie={movie}
            onToggleWishlist={onToggleWishlist}
            isInWishlist={isInWishlist(movie.id)}
            onClick={onMovieClick}
          />
        ))}
      </div>
      
      {pageInfo && pageInfo.totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={Math.min(pageInfo.totalPages, 500)}
          onPageChange={handlePageChange}
        />
      )}
    </div>
  );
};

export default HomePage;

