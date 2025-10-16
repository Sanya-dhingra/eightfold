const API_KEY = 'fa51fb624765e6366e11b3c99b42bebb';ls
const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';

const apiRequest = async (endpoint, params = {}) => {
  try {
    const queryParams = new URLSearchParams({
      api_key: API_KEY,
      language: 'en-US',
      ...params
    });

    const url = `${BASE_URL}${endpoint}?${queryParams}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

export const fetchPopularMovies = async (page = 1) => {
  return apiRequest('/movie/popular', { page });
};
export const searchMovies = async (query, page = 1) => {
  if (!query || !query.trim()) {
    throw new Error('Search query is required');
  }
  return apiRequest('/search/movie', { query: query.trim(), page });
};
export const fetchMovieDetails = async (movieId) => {
  if (!movieId) {
    throw new Error('Movie ID is required');
  }
  return apiRequest(`/movie/${movieId}`);
};
export const fetchMovieCredits = async (movieId) => {
  if (!movieId) {
    throw new Error('Movie ID is required');
  }
  return apiRequest(`/movie/${movieId}/credits`);
};
export const getImageUrl = (path, size = 'w500') => {
  if (!path) {
    return 'https://via.placeholder.com/500x750?text=No+Image';
  }
  return `${IMAGE_BASE_URL}/${size}${path}`;
};

export const getBackdropUrl = (path, size = 'original') => {
  if (!path) {
    return null;
  }
  return `${IMAGE_BASE_URL}/${size}${path}`;
};

// Export constants for use in components
export const IMAGE_SIZES = {
  POSTER_SMALL: 'w185',
  POSTER_MEDIUM: 'w342',
  POSTER_LARGE: 'w500',
  BACKDROP_SMALL: 'w300',
  BACKDROP_MEDIUM: 'w780',
  BACKDROP_LARGE: 'w1280',
  BACKDROP_ORIGINAL: 'original'
};

export default {
  fetchPopularMovies,
  searchMovies,
  fetchMovieDetails,
  fetchMovieCredits,
  getImageUrl,
  getBackdropUrl,
  IMAGE_SIZES
};

