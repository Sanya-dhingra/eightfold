import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import MovieCard from '../components/MovieCard';
import Pagination from '../components/Pagination';
import { searchMovies } from '../utils/api';
import '../components/MovieList.css';

const SearchPage = ({ onToggleWishlist, isInWishlist, onMovieClick }) => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const query = searchParams.get('query') || '';
  
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pageInfo, setPageInfo] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    setCurrentPage(1);
  }, [query]);

  useEffect(() => {
    if (query) {
      loadSearchResults(currentPage, query);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentPage, query]);

  const loadSearchResults = async (page, searchQuery) => {
    try {
      setLoading(true);
      setError(null);

      const data = await searchMovies(searchQuery, page);
      setMovies(data.results || []);
      
      setPageInfo({
        currentPage: data.page,
        totalPages: data.total_pages,
        totalResults: data.total_results
      });
      
    } catch (err) {
      setError(err.message);
      console.error('Error searching movies:', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (page) => {
    if (page >= 1 && page <= (pageInfo?.totalPages || 500)) {
      setCurrentPage(page);
    }
  };

  const handleClearSearch = () => {
    navigate('/');
  };

  if (!query) {
    navigate('/');
    return null;
  }

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Searching for movies...</p>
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

  return (
    <div className="movie-list-container">
      <div className="search-results-header">
        <h2>Search results for: "{query}"</h2>
        <button className="clear-search-btn" onClick={handleClearSearch}>
          ✕ Clear Search
        </button>
      </div>

      {movies.length === 0 ? (
        <div className="no-movies">
          <p>No movies found for "{query}"</p>
        </div>
      ) : (
        <>
          {pageInfo && (
            <div className="pagination-info">
              <p>
                Found <strong>{pageInfo.totalResults.toLocaleString()}</strong> results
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
        </>
      )}
    </div>
  );
};

export default SearchPage;

