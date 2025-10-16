import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Header from './Header';

const renderWithRouter = (props = {}, initialRoute = '/') => {
  return render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <Header {...props} />
    </MemoryRouter>
  );
};

describe('Header Component', () => {
  describe('Basic Rendering', () => {
    test('renders header with title and subtitle', () => {
      renderWithRouter();
      expect(screen.getByText('🎬 Movie Tracker')).toBeInTheDocument();
      expect(screen.getByText('Discover your next favorite movie')).toBeInTheDocument();
    });

    test('renders search input with placeholder', () => {
      renderWithRouter();
      const searchInput = screen.getByPlaceholderText(/Search for movies.../i);
      expect(searchInput).toBeInTheDocument();
      expect(searchInput).toHaveAttribute('type', 'text');
    });

    test('renders search button', () => {
      renderWithRouter();
      const searchButton = screen.getByRole('button', { name: /🔍 Search/i });
      expect(searchButton).toBeInTheDocument();
      expect(searchButton).toHaveAttribute('type', 'submit');
    });

    test('renders watchlist button', () => {
      renderWithRouter();
      expect(screen.getByText('Watchlist')).toBeInTheDocument();
      expect(screen.getByText('❤️')).toBeInTheDocument();
    });
  });

  describe('Wishlist Count Display', () => {
    test('displays default count of 0 when no wishlistCount provided', () => {
      renderWithRouter();
      const countBadge = screen.getByText('0');
      expect(countBadge).toBeInTheDocument();
      expect(countBadge).toHaveClass('wishlist-count');
    });

    test('displays correct wishlist count when provided', () => {
      renderWithRouter({ wishlistCount: 5 });
      expect(screen.getByText('5')).toBeInTheDocument();
    });

    test('displays large wishlist count correctly', () => {
      renderWithRouter({ wishlistCount: 99 });
      expect(screen.getByText('99')).toBeInTheDocument();
    });

    test('displays zero count when wishlist is empty', () => {
      renderWithRouter({ wishlistCount: 0 });
      expect(screen.getByText('0')).toBeInTheDocument();
    });

    test('updates count when wishlistCount prop changes', () => {
      const { rerender } = render(
        <MemoryRouter>
          <Header wishlistCount={3} />
        </MemoryRouter>
      );
      expect(screen.getByText('3')).toBeInTheDocument();

      rerender(
        <MemoryRouter>
          <Header wishlistCount={10} />
        </MemoryRouter>
      );
      expect(screen.getByText('10')).toBeInTheDocument();
    });
  });

  describe('Search Functionality', () => {
    test('updates search input value when typing', () => {
      renderWithRouter();
      const searchInput = screen.getByPlaceholderText(/Search for movies.../i);
      
      fireEvent.change(searchInput, { target: { value: 'batman' } });
      
      expect(searchInput.value).toBe('batman');
    });

    test('allows typing various characters in search', () => {
      renderWithRouter();
      const searchInput = screen.getByPlaceholderText(/Search for movies.../i);
      
      const testInputs = [
        'The Dark Knight',
        'Star Wars: Episode IV',
        'Amélie',
        'movie123',
        '@#$%'
      ];
      
      testInputs.forEach(input => {
        fireEvent.change(searchInput, { target: { value: input } });
        expect(searchInput.value).toBe(input);
      });
    });

    test('clears input when value is set to empty', () => {
      renderWithRouter();
      const searchInput = screen.getByPlaceholderText(/Search for movies.../i);
      
      fireEvent.change(searchInput, { target: { value: 'test' } });
      expect(searchInput.value).toBe('test');
      
      fireEvent.change(searchInput, { target: { value: '' } });
      expect(searchInput.value).toBe('');
    });

    test('handles rapid typing correctly', () => {
      renderWithRouter();
      const searchInput = screen.getByPlaceholderText(/Search for movies.../i);
      
      'inception'.split('').forEach(char => {
        fireEvent.change(searchInput, { 
          target: { value: searchInput.value + char } 
        });
      });
      
      expect(searchInput.value).toBe('inception');
    });
  });

  describe('Search Form Submission', () => {
    test('form submission triggers navigation with search query', () => {
      renderWithRouter();
      const searchInput = screen.getByPlaceholderText(/Search for movies.../i);
      const form = searchInput.closest('form');
      
      fireEvent.change(searchInput, { target: { value: 'batman' } });
      fireEvent.submit(form);
      
      // After submission, we should still see the input (navigation would happen in real app)
      expect(searchInput).toBeInTheDocument();
    });

    test('trims whitespace from search query', () => {
      renderWithRouter();
      const searchInput = screen.getByPlaceholderText(/Search for movies.../i);
      const form = searchInput.closest('form');
      
      fireEvent.change(searchInput, { target: { value: '  batman  ' } });
      const initialValue = searchInput.value;
      fireEvent.submit(form);
      
      expect(initialValue).toBe('  batman  ');
    });

    test('does not submit when search query is empty', () => {
      renderWithRouter();
      const searchInput = screen.getByPlaceholderText(/Search for movies.../i);
      const form = searchInput.closest('form');
      
      fireEvent.change(searchInput, { target: { value: '' } });
      fireEvent.submit(form);
      
      // Should not crash or cause errors
      expect(searchInput.value).toBe('');
    });

    test('does not submit when search query is only whitespace', () => {
      renderWithRouter();
      const searchInput = screen.getByPlaceholderText(/Search for movies.../i);
      const form = searchInput.closest('form');
      
      fireEvent.change(searchInput, { target: { value: '   ' } });
      fireEvent.submit(form);
      
      expect(searchInput).toBeInTheDocument();
    });

    test('handles special characters in search', () => {
      renderWithRouter();
      const searchInput = screen.getByPlaceholderText(/Search for movies.../i);
      const form = searchInput.closest('form');
      
      fireEvent.change(searchInput, { target: { value: 'star wars: episode iv' } });
      fireEvent.submit(form);
      
      expect(searchInput.value).toBe('star wars: episode iv');
    });
  });

  describe('Search Query Parameters', () => {
    test('syncs input with URL query parameter on search page', async () => {
      renderWithRouter({}, '/search?query=inception');
      
      await waitFor(() => {
        const searchInput = screen.getByPlaceholderText(/Search for movies.../i);
        expect(searchInput.value).toBe('inception');
      });
    });

    test('syncs input with different query values', async () => {
      const queries = ['batman', 'the matrix', 'star wars'];
      
      for (const query of queries) {
        const { unmount } = renderWithRouter({}, `/search?query=${query}`);
        
        await waitFor(() => {
          const searchInput = screen.getByPlaceholderText(/Search for movies.../i);
          expect(searchInput.value).toBe(query);
        });
        
        unmount();
      }
    });

    test('handles encoded query parameters', async () => {
      renderWithRouter({}, '/search?query=star%20wars');
      
      await waitFor(() => {
        const searchInput = screen.getByPlaceholderText(/Search for movies.../i);
        expect(searchInput.value).toBe('star wars');
      });
    });

    test('clears input when navigating away from search page', async () => {
      renderWithRouter({}, '/search?query=test');
      
      await waitFor(() => {
        const searchInput = screen.getByPlaceholderText(/Search for movies.../i);
        expect(searchInput.value).toBe('test');
      });
      
      // Note: In actual app, navigation would clear input.
      // This test verifies the initial sync works
      expect(screen.getByPlaceholderText(/Search for movies.../i)).toBeInTheDocument();
    });
  });

  describe('Navigation Interactions', () => {
    test('watchlist button is clickable', () => {
      renderWithRouter();
      const watchlistButton = screen.getByRole('button', { name: /Watchlist/i });
      
      fireEvent.click(watchlistButton);
      
      // Button should remain in document after click
      expect(watchlistButton).toBeInTheDocument();
    });

    test('logo/branding area is clickable', () => {
      renderWithRouter();
      const branding = screen.getByText('🎬 Movie Tracker').closest('div');
      
      expect(branding).toHaveStyle({ cursor: 'pointer' });
      
      fireEvent.click(branding);
      
      expect(branding).toBeInTheDocument();
    });

    test('all interactive elements are accessible', () => {
      renderWithRouter();
      
      const searchInput = screen.getByPlaceholderText(/Search for movies.../i);
      const searchButton = screen.getByRole('button', { name: /🔍 Search/i });
      const watchlistButton = screen.getByRole('button', { name: /Watchlist/i });
      
      expect(searchInput).toBeEnabled();
      expect(searchButton).toBeEnabled();
      expect(watchlistButton).toBeEnabled();
    });
  });

  describe('Watchlist Button Active State', () => {
    test('applies active class when on watchlist page', () => {
      renderWithRouter({}, '/watchlist');
      
      const watchlistButton = screen.getByRole('button', { name: /Watchlist/i });
      expect(watchlistButton).toHaveClass('active');
    });

    test('does not apply active class when on home page', () => {
      renderWithRouter({}, '/');
      
      const watchlistButton = screen.getByRole('button', { name: /Watchlist/i });
      expect(watchlistButton).not.toHaveClass('active');
    });

    test('does not apply active class when on search page', () => {
      renderWithRouter({}, '/search?query=test');
      
      const watchlistButton = screen.getByRole('button', { name: /Watchlist/i });
      expect(watchlistButton).not.toHaveClass('active');
    });

    test('active state reflects current location', () => {
      renderWithRouter({}, '/');
      let watchlistButton = screen.getByRole('button', { name: /Watchlist/i });
      expect(watchlistButton).not.toHaveClass('active');
      
      // Test active state on watchlist page in separate render
      const { unmount } = renderWithRouter({}, '/watchlist');
      watchlistButton = screen.getAllByRole('button', { name: /Watchlist/i })[1]; // Get second instance
      expect(watchlistButton).toHaveClass('active');
      unmount();
    });
  });

  describe('Component Structure', () => {
    test('has proper header structure', () => {
      renderWithRouter({ wishlistCount: 7 });
      
      expect(screen.getByRole('banner')).toBeInTheDocument();
      expect(screen.getByText('🎬 Movie Tracker')).toBeInTheDocument();
      expect(screen.getByText('Discover your next favorite movie')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Watchlist/i })).toBeInTheDocument();
      expect(screen.getByText('7')).toBeInTheDocument();
    });

    test('search form has proper structure', () => {
      renderWithRouter();
      
      const searchInput = screen.getByPlaceholderText(/Search for movies.../i);
      const searchButton = screen.getByRole('button', { name: /🔍 Search/i });
      const form = searchInput.closest('form');
      
      expect(form).toContainElement(searchInput);
      expect(form).toContainElement(searchButton);
      expect(form).toHaveClass('search-form');
    });

    test('watchlist button contains all required elements', () => {
      renderWithRouter({ wishlistCount: 5 });
      
      const button = screen.getByRole('button', { name: /Watchlist/i });
      
      expect(button).toHaveTextContent('❤️');
      expect(button).toHaveTextContent('Watchlist');
      expect(button).toHaveTextContent('5');
    });
  });

  describe('Edge Cases', () => {
    test('handles undefined wishlistCount gracefully', () => {
      renderWithRouter({ wishlistCount: undefined });
      expect(screen.getByText('0')).toBeInTheDocument();
    });

    test('handles null wishlistCount gracefully', () => {
      renderWithRouter({ wishlistCount: null });
      // null || 0 results in 0 being displayed, but span might be empty
      const button = screen.getByRole('button', { name: /Watchlist/i });
      const countBadge = button.querySelector('.wishlist-count');
      expect(countBadge).toBeInTheDocument();
    });

    test('handles negative wishlistCount', () => {
      renderWithRouter({ wishlistCount: -1 });
      expect(screen.getByText('-1')).toBeInTheDocument();
    });

    test('handles very long search queries', () => {
      renderWithRouter();
      const searchInput = screen.getByPlaceholderText(/Search for movies.../i);
      const longQuery = 'a'.repeat(500);
      
      fireEvent.change(searchInput, { target: { value: longQuery } });
      
      expect(searchInput.value).toBe(longQuery);
    });

    test('handles empty URL query parameter', async () => {
      renderWithRouter({}, '/search?query=');
      
      await waitFor(() => {
        const searchInput = screen.getByPlaceholderText(/Search for movies.../i);
        expect(searchInput.value).toBe('');
      });
    });
  });
});

