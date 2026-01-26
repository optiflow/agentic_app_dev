import { Link, useLocation } from 'react-router-dom';

function Header() {
  const location = useLocation();

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <header className="bg-hdb-blue text-white shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center space-x-2">
            <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 3L2 12h3v9h6v-6h2v6h6v-9h3L12 3z" />
            </svg>
            <span className="text-xl font-bold">HDB Listings</span>
          </Link>

          <nav className="hidden md:flex items-center space-x-6">
            <Link
              to="/"
              className={`hover:text-gray-200 transition-colors ${
                isActive('/') && location.pathname === '/' ? 'border-b-2 border-white pb-1' : ''
              }`}
            >
              Home
            </Link>
            <Link
              to="/listings"
              className={`hover:text-gray-200 transition-colors ${
                isActive('/listings') ? 'border-b-2 border-white pb-1' : ''
              }`}
            >
              Browse
            </Link>
            <Link
              to="/listings?listingType=sale"
              className="hover:text-gray-200 transition-colors"
            >
              For Sale
            </Link>
            <Link
              to="/listings?listingType=rent"
              className="hover:text-gray-200 transition-colors"
            >
              For Rent
            </Link>
            <Link
              to="/ai-search"
              className={`hover:text-gray-200 transition-colors flex items-center gap-1 ${
                isActive('/ai-search') ? 'border-b-2 border-white pb-1' : ''
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
              AI Search
            </Link>
            <Link
              to="/create"
              className="bg-white text-hdb-blue px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors font-semibold"
            >
              Post Listing
            </Link>
          </nav>

          <button className="md:hidden p-2">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}

export default Header;
