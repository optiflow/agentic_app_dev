import { useParams, Link, useNavigate } from 'react-router-dom';
import { useListing, deleteListing } from '../hooks/useApi';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

function ListingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: listing, loading, error } = useListing(id || '');

  const formatPrice = (price: number, type: 'sale' | 'rent') => {
    if (type === 'rent') {
      return `$${price.toLocaleString()}/month`;
    }
    return `$${price.toLocaleString()}`;
  };

  const handleDelete = async () => {
    if (!id || !window.confirm('Are you sure you want to delete this listing?')) return;

    try {
      await deleteListing(id);
      navigate('/listings');
    } catch (err) {
      alert('Failed to delete listing');
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <LoadingSpinner />
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="container mx-auto px-4 py-8">
        <ErrorMessage message={error || 'Listing not found'} />
        <div className="text-center mt-4">
          <Link to="/listings" className="text-hdb-blue hover:underline">
            Back to listings
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <nav className="text-sm mb-6">
        <ol className="flex items-center space-x-2">
          <li>
            <Link to="/" className="text-gray-500 hover:text-hdb-blue">Home</Link>
          </li>
          <li className="text-gray-400">/</li>
          <li>
            <Link to="/listings" className="text-gray-500 hover:text-hdb-blue">Listings</Link>
          </li>
          <li className="text-gray-400">/</li>
          <li className="text-gray-700 truncate max-w-xs">{listing.title}</li>
        </ol>
      </nav>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2">
          {/* Image Gallery Placeholder */}
          <div className="bg-gray-200 rounded-lg h-96 flex items-center justify-center mb-6">
            <div className="text-center text-gray-400">
              <svg className="w-24 h-24 mx-auto mb-2" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 3L2 12h3v9h6v-6h2v6h6v-9h3L12 3z" />
              </svg>
              <p>Property Image</p>
            </div>
          </div>

          {/* Title and Price */}
          <div className="mb-6">
            <div className="flex items-start justify-between">
              <div>
                <span className={`${listing.listing_type === 'sale' ? 'badge-sale' : 'badge-rent'} mb-2`}>
                  {listing.listing_type === 'sale' ? 'For Sale' : 'For Rent'}
                </span>
                <h1 className="text-3xl font-bold text-gray-900 mt-2">{listing.title}</h1>
              </div>
              <p className="text-3xl font-bold text-hdb-blue">
                {formatPrice(listing.price, listing.listing_type)}
              </p>
            </div>
            <p className="text-gray-600 mt-2">
              {listing.block} {listing.street_name}, {listing.town}
            </p>
          </div>

          {/* Key Details */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-gray-50 p-4 rounded-lg text-center">
              <p className="text-gray-500 text-sm">Flat Type</p>
              <p className="font-semibold text-lg">{listing.flat_type}</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg text-center">
              <p className="text-gray-500 text-sm">Floor Area</p>
              <p className="font-semibold text-lg">{listing.floor_area_sqm} sqm</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg text-center">
              <p className="text-gray-500 text-sm">Bedrooms</p>
              <p className="font-semibold text-lg">{listing.num_bedrooms || '-'}</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg text-center">
              <p className="text-gray-500 text-sm">Bathrooms</p>
              <p className="font-semibold text-lg">{listing.num_bathrooms || '-'}</p>
            </div>
          </div>

          {/* Description */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">Description</h2>
            <p className="text-gray-700 whitespace-pre-line">
              {listing.description || 'No description provided.'}
            </p>
          </div>

          {/* Property Details */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">Property Details</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-gray-600">Town</span>
                <span className="font-medium">{listing.town}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-gray-600">Region</span>
                <span className="font-medium">{listing.region}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-gray-600">Block</span>
                <span className="font-medium">{listing.block}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-gray-600">Street</span>
                <span className="font-medium">{listing.street_name}</span>
              </div>
              {listing.floor_level && (
                <div className="flex justify-between py-2 border-b border-gray-100">
                  <span className="text-gray-600">Floor Level</span>
                  <span className="font-medium">{listing.floor_level}</span>
                </div>
              )}
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-gray-600">Lease Start</span>
                <span className="font-medium">{listing.lease_commence_year}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-gray-600">Remaining Lease</span>
                <span className="font-medium">{listing.remaining_lease_years} years</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-gray-600">Status</span>
                <span className="font-medium capitalize">{listing.status}</span>
              </div>
            </div>
          </div>

          {/* Amenities */}
          {listing.amenities && listing.amenities.length > 0 && (
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <h2 className="text-xl font-semibold mb-4">Amenities & Features</h2>
              <div className="flex flex-wrap gap-2">
                {listing.amenities.map((amenity, index) => (
                  <span
                    key={index}
                    className="bg-blue-50 text-hdb-blue px-3 py-1 rounded-full text-sm"
                  >
                    {amenity}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          {/* Contact Card */}
          <div className="bg-white rounded-lg shadow-md p-6 sticky top-4">
            <h2 className="text-xl font-semibold mb-4">Contact Agent</h2>

            {listing.contact_name || listing.contact_phone || listing.contact_email ? (
              <div className="space-y-4">
                {listing.contact_name && (
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-hdb-blue rounded-full flex items-center justify-center text-white font-semibold">
                      {listing.contact_name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold">{listing.contact_name}</p>
                      <p className="text-sm text-gray-500">Property Agent</p>
                    </div>
                  </div>
                )}

                {listing.contact_phone && (
                  <a
                    href={`tel:${listing.contact_phone}`}
                    className="flex items-center gap-3 p-3 bg-green-50 rounded-lg hover:bg-green-100 transition-colors"
                  >
                    <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                    <span className="font-medium text-green-700">{listing.contact_phone}</span>
                  </a>
                )}

                {listing.contact_email && (
                  <a
                    href={`mailto:${listing.contact_email}?subject=Inquiry about ${listing.title}`}
                    className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
                  >
                    <svg className="w-5 h-5 text-hdb-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    <span className="font-medium text-hdb-blue truncate">{listing.contact_email}</span>
                  </a>
                )}

                <button className="w-full btn-primary">
                  Send Inquiry
                </button>
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">
                No contact information available
              </p>
            )}

            <div className="mt-6 pt-6 border-t border-gray-200">
              <button
                onClick={handleDelete}
                className="w-full text-red-600 hover:text-red-700 text-sm"
              >
                Delete Listing
              </button>
            </div>
          </div>

          {/* Listing Info */}
          <div className="bg-gray-50 rounded-lg p-4 mt-4 text-sm text-gray-500">
            <p>Listed: {new Date(listing.created_at).toLocaleDateString()}</p>
            <p>Updated: {new Date(listing.updated_at).toLocaleDateString()}</p>
            <p className="truncate">ID: {listing.id}</p>
          </div>
        </div>
      </div>

      {/* Back Link */}
      <div className="mt-8">
        <Link to="/listings" className="text-hdb-blue hover:underline flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to listings
        </Link>
      </div>
    </div>
  );
}

export default ListingDetailPage;
