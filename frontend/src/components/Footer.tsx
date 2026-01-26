import { Link } from 'react-router-dom';

function Footer() {
  return (
    <footer className="bg-gray-800 text-gray-300 py-8">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-white font-bold text-lg mb-4">HDB Listings</h3>
            <p className="text-sm">
              Your trusted platform for finding HDB flats in Singapore.
              Browse listings for sale and rent across all towns.
            </p>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/" className="hover:text-white">Home</Link></li>
              <li><Link to="/listings" className="hover:text-white">Browse All</Link></li>
              <li><Link to="/listings?listingType=sale" className="hover:text-white">For Sale</Link></li>
              <li><Link to="/listings?listingType=rent" className="hover:text-white">For Rent</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Popular Towns</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/listings?town=Tampines" className="hover:text-white">Tampines</Link></li>
              <li><Link to="/listings?town=Punggol" className="hover:text-white">Punggol</Link></li>
              <li><Link to="/listings?town=Sengkang" className="hover:text-white">Sengkang</Link></li>
              <li><Link to="/listings?town=Woodlands" className="hover:text-white">Woodlands</Link></li>
              <li><Link to="/listings?town=Jurong%20West" className="hover:text-white">Jurong West</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Resources</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="https://www.hdb.gov.sg" target="_blank" rel="noopener noreferrer" className="hover:text-white">HDB Official Site</a></li>
              <li><a href="https://www.hdb.gov.sg/residential/buying-a-flat" target="_blank" rel="noopener noreferrer" className="hover:text-white">Buying Guide</a></li>
              <li><a href="https://www.hdb.gov.sg/residential/selling-a-flat" target="_blank" rel="noopener noreferrer" className="hover:text-white">Selling Guide</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-8 pt-8 text-sm text-center">
          <p>&copy; {new Date().getFullYear()} HDB Listings Singapore. All rights reserved.</p>
          <p className="mt-2 text-gray-500">
            This is a demo platform. Not affiliated with the Housing & Development Board.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
