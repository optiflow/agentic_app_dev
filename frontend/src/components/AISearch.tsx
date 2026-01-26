import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import type { Listing } from '../types';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  results?: Listing[];
  interpretation?: string;
  confidence?: number;
}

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

function AISearch() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Fetch suggestions on mount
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

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  const handleSubmit = async (query: string) => {
    if (!query.trim() || loading) return;

    const userMessage: Message = {
      role: 'user',
      content: query,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/ai/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query })
      });

      const data: SearchResponse = await response.json();

      const assistantMessage: Message = {
        role: 'assistant',
        content: data.success ? data.summary : (data.error || 'Sorry, I encountered an error. Please try again.'),
        timestamp: new Date(),
        results: data.results,
        interpretation: data.interpretation,
        confidence: data.confidence
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      const errorMessage: Message = {
        role: 'assistant',
        content: 'Sorry, I couldn\'t process your request. Please check if the server is running and try again.',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(input);
    }
  };

  const clearConversation = async () => {
    try {
      await fetch('/api/ai/conversation', { method: 'DELETE' });
      setMessages([]);
    } catch (error) {
      console.error('Failed to clear conversation:', error);
    }
  };

  const formatPrice = (price: number, type: 'sale' | 'rent') => {
    if (type === 'rent') return `$${price.toLocaleString()}/mo`;
    return `$${price.toLocaleString()}`;
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 bg-hdb-blue text-white p-4 rounded-full shadow-lg hover:bg-blue-800 transition-all z-50 flex items-center gap-2"
        aria-label="Open AI Search"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
        </svg>
        <span className="hidden md:inline font-medium">AI Search</span>
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 w-full max-w-md bg-white rounded-lg shadow-2xl z-50 flex flex-col max-h-[600px] border border-gray-200">
      {/* Header */}
      <div className="bg-hdb-blue text-white p-4 rounded-t-lg flex justify-between items-center">
        <div className="flex items-center gap-2">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
          <div>
            <h3 className="font-semibold">AI Property Search</h3>
            <p className="text-xs text-blue-100">Powered by Google Gemini</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {messages.length > 0 && (
            <button
              onClick={clearConversation}
              className="text-blue-100 hover:text-white text-sm"
              title="Clear conversation"
            >
              Clear
            </button>
          )}
          <button
            onClick={() => setIsOpen(false)}
            className="text-white hover:bg-blue-700 p-1 rounded"
            aria-label="Close"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-[300px]">
        {messages.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            <p className="mb-4">Ask me anything about HDB properties!</p>
            <p className="text-sm mb-4">Try one of these:</p>
            <div className="flex flex-wrap gap-2 justify-center">
              {suggestions.slice(0, 4).map((suggestion, index) => (
                <button
                  key={index}
                  onClick={() => handleSubmit(suggestion)}
                  className="text-xs bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-full text-gray-700 transition-colors"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((message, index) => (
            <div
              key={index}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-lg p-3 ${
                  message.role === 'user'
                    ? 'bg-hdb-blue text-white'
                    : 'bg-gray-100 text-gray-800'
                }`}
              >
                <p className="text-sm">{message.content}</p>

                {/* Show interpretation */}
                {message.interpretation && (
                  <p className="text-xs mt-2 opacity-75">
                    Understood: {message.interpretation}
                  </p>
                )}

                {/* Show results */}
                {message.results && message.results.length > 0 && (
                  <div className="mt-3 space-y-2">
                    <p className="text-xs font-medium">
                      Found {message.results.length} properties:
                    </p>
                    {message.results.slice(0, 3).map((listing) => (
                      <Link
                        key={listing.id}
                        to={`/listings/${listing.id}`}
                        onClick={() => setIsOpen(false)}
                        className="block bg-white rounded p-2 text-gray-800 hover:bg-gray-50 transition-colors"
                      >
                        <p className="font-medium text-sm truncate">{listing.title}</p>
                        <div className="flex justify-between items-center mt-1">
                          <span className="text-hdb-blue font-semibold text-sm">
                            {formatPrice(listing.price, listing.listing_type)}
                          </span>
                          <span className="text-xs text-gray-500">
                            {listing.flat_type} · {listing.town}
                          </span>
                        </div>
                      </Link>
                    ))}
                    {message.results.length > 3 && (
                      <Link
                        to="/listings"
                        onClick={() => setIsOpen(false)}
                        className="text-xs text-hdb-blue hover:underline block text-center"
                      >
                        View all {message.results.length} results →
                      </Link>
                    )}
                  </div>
                )}

                {message.results && message.results.length === 0 && message.role === 'assistant' && (
                  <p className="text-xs mt-2 opacity-75">
                    Try broadening your search criteria.
                  </p>
                )}
              </div>
            </div>
          ))
        )}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 rounded-lg p-3">
              <div className="flex items-center gap-2">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
                <span className="text-sm text-gray-500">Searching...</span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-gray-200">
        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="e.g., 4-room flat in Tampines under 500K"
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-hdb-blue focus:border-transparent text-sm"
            disabled={loading}
          />
          <button
            onClick={() => handleSubmit(input)}
            disabled={loading || !input.trim()}
            className="bg-hdb-blue text-white px-4 py-2 rounded-lg hover:bg-blue-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
        <p className="text-xs text-gray-400 mt-2 text-center">
          Describe what you're looking for in plain English
        </p>
      </div>
    </div>
  );
}

export default AISearch;
