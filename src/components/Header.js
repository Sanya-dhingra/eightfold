import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import './Header.css';

const Header = ({ wishlistCount = 0 }) => {
  const [searchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  useEffect(() => {
    const query = searchParams.get('query');
    if (query) {
      setSearchQuery(query);
    } else if (location.pathname !== '/search') {
      setSearchQuery('');
    }
  }, [searchParams, location.pathname]);

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?query=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleWishlistClick = () => {
    navigate('/watchlist');
  };

  const isWatchlistActive = location.pathname === '/watchlist';

  return (
    <header className="header">
      <div className="header-content">
        <div className="header-top">
          <div className="header-branding" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
            <h1 className="header-title">🎬 Movie Tracker</h1>
            <p className="header-subtitle">Discover your next favorite movie</p>
          </div>
          
          <button 
            className={`wishlist-btn ${isWatchlistActive ? 'active' : ''}`}
            onClick={handleWishlistClick}
          >
            <span className="wishlist-icon">❤️</span>
            <span className="wishlist-text">Watchlist</span>
            <span className="wishlist-count">{wishlistCount}</span>
          </button>
        </div>

        <form className="search-form" onSubmit={handleSearchSubmit}>
          <div className="search-container">
            <input
              type="text"
              className="search-input"
              placeholder="Search for movies..."
              value={searchQuery}
              onChange={handleSearchChange}
            />
            <button type="submit" className="search-btn">
              🔍 Search
            </button>
          </div>
        </form>
      </div>
    </header>
  );
};

export default Header;

