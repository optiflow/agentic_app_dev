import { Link } from 'react-router-dom';
import { useListings, useStats } from '../hooks/useApi';
import ListingCard from '../components/ListingCard';
import LoadingSpinner from '../components/LoadingSpinner';

function HomePage() {
  const { data: listingsData, loading: listingsLoading } = useListings({ limit: 6 });
  const { data: stats } = useStats();

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-hdb-blue to-blue-800 text-white py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Find Your Perfect HDB Home in Singapore
            </h1>
            <p className="text-xl text-blue-100 mb-8">
              Browse thousands of HDB flats for sale and rent across all towns.
              Your dream home is just a click away.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/listings?listingType=sale"
                className="bg-white text-hdb-blue px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
              >
                Browse For Sale
              </Link>
              <Link
                to="/listings?listingType=rent"
                className="border-2 border-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-hdb-blue transition-colors"
              >
                Browse For Rent
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      {stats && (
        <section className="bg-white py-8 shadow-sm">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              <div>
                <p className="text-3xl font-bold text-hdb-blue">{stats.totalListings}</p>
                <p className="text-gray-600">Active Listings</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-hdb-blue">27</p>
                <p className="text-gray-600">Towns Covered</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-hdb-blue">
                  ${stats.averagePrice ? (stats.averagePrice / 1000).toFixed(0) : 0}K
                </p>
                <p className="text-gray-600">Avg. Sale Price</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-hdb-blue">9</p>
                <p className="text-gray-600">Flat Types</p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Featured Listings */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900">Latest Listings</h2>
            <Link to="/listings" className="text-hdb-blue hover:underline font-semibold">
              View All
            </Link>
          </div>

          {listingsLoading ? (
            <LoadingSpinner />
          ) : listingsData?.listings && listingsData.listings.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {listingsData.listings.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <p>No listings available yet.</p>
              <Link to="/create" className="text-hdb-blue hover:underline">
                Be the first to post a listing
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Browse by Town */}
      <section className="py-12 bg-gray-100">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">
            Browse by Region
          </h2>

          <div className="grid md:grid-cols-3 lg:grid-cols-5 gap-4">
            {[
              { region: 'Central', towns: ['Bishan', 'Toa Payoh', 'Queenstown'] },
              { region: 'East', towns: ['Tampines', 'Bedok', 'Pasir Ris'] },
              { region: 'West', towns: ['Jurong West', 'Clementi', 'Bukit Batok'] },
              { region: 'North', towns: ['Woodlands', 'Yishun', 'Sembawang'] },
              { region: 'North-East', towns: ['Sengkang', 'Punggol', 'Hougang'] },
            ].map((item) => (
              <div key={item.region} className="bg-white rounded-lg p-4 shadow-sm">
                <h3 className="font-semibold text-hdb-blue mb-3">{item.region}</h3>
                <ul className="space-y-2">
                  {item.towns.map((town) => (
                    <li key={town}>
                      <Link
                        to={`/listings?town=${encodeURIComponent(town)}`}
                        className="text-gray-600 hover:text-hdb-blue text-sm"
                      >
                        {town}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-hdb-blue text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to List Your HDB?</h2>
          <p className="text-blue-100 mb-8 max-w-2xl mx-auto">
            Reach thousands of potential buyers and tenants.
            Post your listing today and connect with interested parties.
          </p>
          <Link
            to="/create"
            className="inline-block bg-white text-hdb-blue px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
          >
            Post Your Listing
          </Link>
        </div>
      </section>
    </div>
  );
}

export default HomePage;
