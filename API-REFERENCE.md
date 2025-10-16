# API Reference Guide

This document shows how to use different movie APIs with your Movie Tracker app.

## Current Implementation: TMDB API

The app is currently configured with **The Movie Database (TMDB) API**.

**Your API Key:** `fa51fb624765e6366e11b3c99b42bebb`

### TMDB API Endpoints

```javascript
// Popular Movies (current)
const API_URL = `https://api.themoviedb.org/3/movie/popular?api_key=${API_KEY}&language=en-US&page=1`;

// Top Rated Movies
const API_URL = `https://api.themoviedb.org/3/movie/top_rated?api_key=${API_KEY}&language=en-US&page=1`;

// Now Playing
const API_URL = `https://api.themoviedb.org/3/movie/now_playing?api_key=${API_KEY}&language=en-US&page=1`;

// Upcoming Movies
const API_URL = `https://api.themoviedb.org/3/movie/upcoming?api_key=${API_KEY}&language=en-US&page=1`;

// Search Movies
const API_URL = `https://api.themoviedb.org/3/search/movie?api_key=${API_KEY}&query=batman`;
```

### TMDB Response Structure
```javascript
{
  "results": [
    {
      "id": 12345,
      "title": "Movie Title",
      "poster_path": "/path-to-poster.jpg",
      "overview": "Movie description...",
      "release_date": "2024-01-01",
      "vote_average": 8.5
    }
  ]
}
```

---

## Alternative: OMDb API

**Your OMDb API Key:** `ab15213d`

### How to Switch to OMDb

1. **Update App.js fetch logic:**

```javascript
// OMDb API Configuration
const OMDB_API_KEY = 'ab15213d';
const OMDB_URL = `http://www.omdbapi.com/?apikey=${OMDB_API_KEY}&s=popular&type=movie`;

const fetchMovies = async () => {
  try {
    setLoading(true);
    setError(null);
    
    const response = await fetch(OMDB_URL);
    
    if (!response.ok) {
      throw new Error('Failed to fetch movies');
    }
    
    const data = await response.json();
    
    if (data.Response === 'True') {
      // OMDb returns limited info in search, need to fetch details for each movie
      const detailedMovies = await Promise.all(
        data.Search.slice(0, 20).map(async (movie) => {
          const detailResponse = await fetch(
            `http://www.omdbapi.com/?apikey=${OMDB_API_KEY}&i=${movie.imdbID}&plot=full`
          );
          return detailResponse.json();
        })
      );
      setMovies(detailedMovies);
    } else {
      throw new Error(data.Error || 'Failed to fetch movies');
    }
  } catch (err) {
    setError(err.message);
    console.error('Error fetching movies:', err);
  } finally {
    setLoading(false);
  }
};
```

2. **Update MovieCard component to use OMDb data structure:**
   - Use `src/components/MovieCard-OMDb-Alternative.js` as reference
   - OMDb uses different field names: `Title`, `Poster`, `Year`, `Plot`, `imdbRating`

### OMDb API Endpoints

```javascript
// Search movies by title
`http://www.omdbapi.com/?apikey=${API_KEY}&s=batman&type=movie`

// Get movie by ID
`http://www.omdbapi.com/?apikey=${API_KEY}&i=tt1234567`

// Get movie by title
`http://www.omdbapi.com/?apikey=${API_KEY}&t=The+Dark+Knight`

// Search with pagination
`http://www.omdbapi.com/?apikey=${API_KEY}&s=action&page=2`
```

### OMDb Response Structure
```javascript
{
  "Title": "Movie Title",
  "Year": "2024",
  "imdbID": "tt1234567",
  "Type": "movie",
  "Poster": "https://...",
  "Plot": "Movie description...",
  "imdbRating": "8.5"
}
```

---

## API Comparison

| Feature | TMDB | OMDb |
|---------|------|------|
| Free Tier | ✅ Yes (1000 req/day) | ✅ Yes (1000 req/day) |
| Image Quality | ⭐⭐⭐⭐⭐ Excellent | ⭐⭐⭐ Good |
| Movie Data | Very comprehensive | Moderate |
| Popular Movies Endpoint | ✅ Yes | ❌ No (use search) |
| Search | ✅ Yes | ✅ Yes |
| Ratings | TMDB + IMDB | IMDB only |

---

## Recommended: Keep TMDB

The current TMDB implementation is recommended because:
- Better image quality
- Direct "popular movies" endpoint
- More comprehensive data
- No need for additional API calls
- Better documentation

OMDb is good for:
- IMDB-specific data
- Simpler data structure
- Title-based searches
- Older movies database

---

## Your API Keys Summary

- **TMDB API Key:** `fa51fb624765e6366e11b3c99b42bebb`
- **TMDB Read Token:** `eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiJmYTUxZmI2MjQ3NjVlNjM2NmUxMWIzYzk5YjQyYmViYiIsIm5iZiI6MTY4OTU4OTY1MS45NDU5OTk5LCJzdWIiOiI2NGI1MTc5M2UwY2E3ZjAwYzhjZjMxZmUiLCJzY29wZXMiOlsiYXBpX3JlYWQiXSwidmVyc2lvbiI6MX0.u601doGEUCHfDtBW7e-8UdB8IBqPLXc1Rg4uSlgoqFs`
- **OMDb API Key:** `ab15213d`

> **Note:** Keep these keys private and don't commit them to public repositories!

