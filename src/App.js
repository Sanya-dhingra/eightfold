import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import Header from './components/Header';
import HomePage from './pages/HomePage';
import SearchPage from './pages/SearchPage';
import WatchlistPage from './pages/WatchlistPage';
import MovieDetails from './components/MovieDetails';

function App() {
  const [wishlist, setWishlist] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState(null);

  useEffect(() => {
    const savedWishlist = localStorage.getItem('movieWishlist');
    if (savedWishlist) {
      setWishlist(JSON.parse(savedWishlist));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('movieWishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  const handleToggleWishlist = (movie) => {
    setWishlist((prevWishlist) => {
      const isInWishlist = prevWishlist.some((item) => item.id === movie.id);
      
      if (isInWishlist) {
        return prevWishlist.filter((item) => item.id !== movie.id);
      } else {
        return [...prevWishlist, movie];
      }
    });
  };

  const isInWishlist = (movieId) => {
    return wishlist.some((item) => item.id === movieId);
  };

  const handleMovieClick = (movie) => {
    setSelectedMovie(movie);
  };

  const handleCloseDetails = () => {
    setSelectedMovie(null);
  };

  return (
    <Router>
      <div className="App">
        <Header wishlistCount={wishlist.length} />
        
        <main className="main-content">
          <Routes>
            <Route 
              path="/" 
              element={
                <HomePage 
                  onToggleWishlist={handleToggleWishlist}
                  isInWishlist={isInWishlist}
                  onMovieClick={handleMovieClick}
                />
              } 
            />
            <Route 
              path="/home" 
              element={<Navigate to="/" replace />} 
            />
            <Route 
              path="/search" 
              element={
                <SearchPage 
                  onToggleWishlist={handleToggleWishlist}
                  isInWishlist={isInWishlist}
                  onMovieClick={handleMovieClick}
                />
              } 
            />
            <Route 
              path="/watchlist" 
              element={
                <WatchlistPage 
                  watchlistMovies={wishlist}
                  onToggleWishlist={handleToggleWishlist}
                  onMovieClick={handleMovieClick}
                />
              } 
            />
          </Routes>
        </main>

        {selectedMovie && (
          <MovieDetails
            movie={selectedMovie}
            onClose={handleCloseDetails}
            onToggleWishlist={handleToggleWishlist}
            isInWishlist={isInWishlist(selectedMovie.id)}
          />
        )}
      </div>
    </Router>
  );
}

export default App;
