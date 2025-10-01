import React, { useState, useEffect } from 'react';
import { Search, Loader2, AlertCircle, Sparkles } from 'lucide-react';
import { namasteAPI, analyticsAPI } from '../services/api';

const SearchBar = ({ onSearchResults, onLoading }) => {
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState(null);
  const [suggestions] = useState([
    'vata dosha imbalance', 'pitta dosha vitiation', 'kapha dosha excess',
    'amavata', 'madhumeha', 'yakrit vikar', 'hridroga', 
    'kasa', 'swasa', 'fever', 'cough', 'headache'
  ]);

  const handleSearch = async (e, searchTerm = null) => {
    if (e?.preventDefault) e.preventDefault();
    const searchQuery = searchTerm || query;
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    setError(null);
    onLoading(true);

    try {
      const results = await namasteAPI.searchTerms(searchQuery);
      onSearchResults(results);
      
      // Track search event (silently, don't break on failure)
      analyticsAPI.trackEvent('search', { query: searchQuery, resultCount: results.totalResults }).catch(() => {});
      
    } catch (error) {
      setError('⚠️ Backend server not connected. Please start the server and try again.');
    } finally {
      setIsSearching(false);
      onLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setQuery(e.target.value);
    if (error) setError(null);
  };

  const handleQuickSearch = (searchTerm) => {
    setQuery(searchTerm);
    // Auto-trigger search
    setTimeout(() => {
      const event = { preventDefault: () => {} };
      handleSearch(event, searchTerm);
    }, 100);
  };

  // Listen for quick search events from parent
  useEffect(() => {
    const handleQuickSearchEvent = (e) => {
      handleQuickSearch(e.detail);
    };
    
    window.addEventListener('quickSearch', handleQuickSearchEvent);
    return () => window.removeEventListener('quickSearch', handleQuickSearchEvent);
  }, []);

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Main Search Form */}
      <form onSubmit={handleSearch} className="relative mb-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-6 w-6" />
          <input
            type="text"
            value={query}
            onChange={handleInputChange}
            placeholder="🔍 Search NAMASTE terms... Try 'vata dosha', 'fever', or 'cough'"
            className="w-full pl-12 pr-32 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-lg shadow-sm transition-all duration-200 hover:border-gray-300"
          />
          <button
            type="submit"
            disabled={isSearching || !query.trim()}
            className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-400 text-white px-6 py-2 rounded-lg font-medium transition-all duration-200 flex items-center gap-2 shadow-sm"
          >
            {isSearching ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Searching...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Search
              </>
            )}
          </button>
        </div>
      </form>

      {/* Quick Search Suggestions */}
      <div className="mb-6">
        <p className="text-sm text-gray-600 mb-3 text-center">💡 Quick search suggestions:</p>
        <div className="flex flex-wrap justify-center gap-2">
          {suggestions.slice(0, 8).map((suggestion) => (
            <button
              key={suggestion}
              onClick={() => handleQuickSearch(suggestion)}
              className="px-3 py-1.5 bg-gradient-to-r from-blue-50 to-purple-50 hover:from-blue-100 hover:to-purple-100 border border-blue-200 text-blue-700 rounded-full text-sm transition-all duration-200 hover:shadow-sm"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>
      
      {/* Error Display */}
      {error && (
        <div className="mt-4 p-4 bg-red-50 border-l-4 border-red-400 rounded-lg flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
          <div>
            <h4 className="font-medium text-red-800">Connection Error</h4>
            <p className="text-red-700 text-sm mt-1">{error}</p>
            <p className="text-red-600 text-xs mt-2">
              Make sure the backend server is running on port 3000
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchBar;