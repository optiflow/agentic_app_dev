import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ListingCard from '../components/ListingCard';
import LoadingSpinner from '../components/LoadingSpinner';
import type { Listing } from '../types';

interface SearchResponse {
  success: boolean;
  query: string;
  interpretation: string;
  parameters: Record<string, unknown>;
  confidence: number;
  suggestions: string[];
  results: Listing[];
  totalFound: number;
  summary: string;
  error?: string;
}

interface SuggestionsResponse {
  success: boolean;
  suggestions: string[];
}

function AISearchPage() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResponse | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);

  useEffect(() => {
    fetch('/api/ai/suggestions')
      .then(res => res.json())
      .then((data: SuggestionsResponse) => {
        if (data.success) {
          setSuggestions(data.suggestions);
        }
      })
      .catch(console.error);
  }, []);

  const handleSearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) return;

    setQuery(searchQuery);
    setLoading(true);

    try {
      const response = await fetch('/api/ai/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: searchQuery })
      });

      const data: SearchResponse = await response.json();
      setResults(data);

      // Add to search history
      setSearchHistory(prev => {
        const newHistory = [searchQuery, ...prev.filter(q => q !== searchQuery)].slice(0, 5);
        return newHistory;
      });
    } catch (error) {
      console.error('Search error:', error);
      setResults({
        success: false,
        query: searchQuery,
        interpretation: '',
        parameters: {},
        confidence: 0,
        suggestions: ['Try again later'],
        results: [],
        totalFound: 0,
        summary: '',
        error: 'Failed to connect to AI service'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch(query);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Hero Section */}
      <div className="text-center mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
          AI-Powered Property Search
        </h1>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Describe your ideal HDB flat in plain English. Our AI will understand your requirements
          and find matching properties for you.
        </p>
      </div>

      {/* Search Form */}
      <div className="max-w-3xl mx-auto mb-8">
        <form onSubmit={handleSubmit} className="relative">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g., 4-room flat near MRT in Tampines, under 500K with good schools nearby"
                className="w-full px-4 py-4 pr-12 text-lg border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-hdb-blue focus:border-transparent"
                disabled={loading}
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="btn-primary px-8 py-4 text-lg disabled:opacity-50"
            >
              {loading ? 'Searching...' : 'Search'}
            </button>
          </div>
        </form>

        {/* Suggestions */}
        {!results && (
          <div className="mt-6">
            <p className="text-sm text-gray-500 mb-3">Try one of these searches:</p>
            <div className="flex flex-wrap gap-2">
              {suggestions.map((suggestion, index) => (
                <button
                  key={index}
                  onClick={() => handleSearch(suggestion)}
                  className="bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-full text-sm text-gray-700 transition-colors"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Search History */}
        {searchHistory.length > 0 && !results && (
          <div className="mt-6">
            <p className="text-sm text-gray-500 mb-3">Recent searches:</p>
            <div className="flex flex-wrap gap-2">
              {searchHistory.map((historyQuery, index) => (
                <button
                  key={index}
                  onClick={() => handleSearch(historyQuery)}
                  className="bg-blue-50 hover:bg-blue-100 px-4 py-2 rounded-full text-sm text-hdb-blue transition-colors flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {historyQuery}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Loading State */}
      {loading && (
        <div className="py-12">
          <LoadingSpinner />
          <p className="text-center text-gray-500 mt-4">
            AI is analyzing your request and searching for properties...
          </p>
        </div>
      )}

      {/* Results */}
      {results && !loading && (
        <div className="max-w-6xl mx-auto">
          {/* AI Summary */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 mb-6">
            <div className="flex items-start gap-4">
              <div className="bg-hdb-blue rounded-full p-2">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <div className="flex-1">
                <p className="text-gray-800 text-lg">{results.summary}</p>
                {results.interpretation && (
                  <p className="text-sm text-gray-500 mt-2">
                    I understood: {results.interpretation}
                  </p>
                )}
                {results.confidence !== undefined && results.confidence > 0 && (
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-xs text-gray-500">Confidence:</span>
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-hdb-blue h-2 rounded-full"
                        style={{ width: `${results.confidence * 100}%` }}
                      />
                    </div>
                    <span className="text-xs text-gray-500">
                      {Math.round(results.confidence * 100)}%
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Extracted Parameters */}
            {Object.keys(results.parameters).length > 0 && (
              <div className="mt-4 pt-4 border-t border-blue-100">
                <p className="text-xs text-gray-500 mb-2">Search parameters detected:</p>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(results.parameters).map(([key, value]) => (
                    <span
                      key={key}
                      className="bg-white px-3 py-1 rounded-full text-xs text-gray-700 border border-blue-200"
                    >
                      {key}: {Array.isArray(value) ? value.join(', ') : String(value)}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Results Count */}
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-900">
              {results.totalFound} Properties Found
            </h2>
            <button
              onClick={() => {
                setResults(null);
                setQuery('');
              }}
              className="text-hdb-blue hover:underline text-sm"
            >
              New Search
            </button>
          </div>

          {/* Results Grid */}
          {results.results.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {results.results.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-gray-50 rounded-lg">
              <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">No matching properties</h3>
              <p className="text-gray-500 mb-4">
                Try adjusting your criteria or broadening your search.
              </p>
              {results.suggestions && results.suggestions.length > 0 && (
                <div className="mt-4">
                  <p className="text-sm text-gray-500 mb-2">Suggestions:</p>
                  <ul className="text-sm text-gray-600">
                    {results.suggestions.map((suggestion, index) => (
                      <li key={index}>• {suggestion}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* View All Link */}
          {results.results.length > 0 && (
            <div className="text-center mt-8">
              <Link
                to="/listings"
                className="btn-secondary inline-flex items-center gap-2"
              >
                Browse All Listings
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
          )}
        </div>
      )}

      {/* How It Works */}
      {!results && !loading && (
        <div className="max-w-4xl mx-auto mt-16">
          <h2 className="text-2xl font-bold text-center text-gray-900 mb-8">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-hdb-blue">1</span>
              </div>
              <h3 className="font-semibold mb-2">Describe Your Needs</h3>
              <p className="text-gray-600 text-sm">
                Tell us what you're looking for in plain English - budget, location, flat type, and any special requirements.
              </p>
            </div>
            <div className="text-center">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-hdb-blue">2</span>
              </div>
              <h3 className="font-semibold mb-2">AI Understands</h3>
              <p className="text-gray-600 text-sm">
                Our AI powered by Google Gemini interprets your request and extracts the relevant search criteria.
              </p>
            </div>
            <div className="text-center">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-hdb-blue">3</span>
              </div>
              <h3 className="font-semibold mb-2">Get Results</h3>
              <p className="text-gray-600 text-sm">
                View matching properties instantly with a helpful summary explaining what was found.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AISearchPage;
