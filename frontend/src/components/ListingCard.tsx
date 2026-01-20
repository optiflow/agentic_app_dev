import { Link } from 'react-router-dom';
import type { Listing } from '../types';

interface ListingCardProps {
  listing: Listing;
}

function ListingCard({ listing }: ListingCardProps) {
  const formatPrice = (price: number, type: 'sale' | 'rent') => {
    if (type === 'rent') {
      return `$${price.toLocaleString()}/mo`;
    }
    return `$${price.toLocaleString()}`;
  };

  return (
    <Link to={`/listings/${listing.id}`} className="card block group">
      <div className="relative h-48 bg-gray-200">
        <div className="absolute inset-0 flex items-center justify-center text-gray-400">
          <svg className="w-16 h-16" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 3L2 12h3v9h6v-6h2v6h6v-9h3L12 3z" />
          </svg>
        </div>
        <div className="absolute top-2 left-2">
          <span className={listing.listing_type === 'sale' ? 'badge-sale' : 'badge-rent'}>
            {listing.listing_type === 'sale' ? 'For Sale' : 'For Rent'}
          </span>
        </div>
        <div className="absolute top-2 right-2">
          <span className="badge bg-gray-800 text-white">
            {listing.flat_type}
          </span>
        </div>
      </div>

      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-semibold text-lg text-gray-900 group-hover:text-hdb-blue transition-colors line-clamp-1">
            {listing.title}
          </h3>
        </div>

        <p className="text-2xl font-bold text-hdb-blue mb-2">
          {formatPrice(listing.price, listing.listing_type)}
        </p>

        <p className="text-gray-600 text-sm mb-3">
          {listing.block} {listing.street_name}, {listing.town}
        </p>

        <div className="flex items-center gap-4 text-sm text-gray-500">
          {listing.num_bedrooms && (
            <span className="flex items-center gap-1">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
              </svg>
              {listing.num_bedrooms} bed
            </span>
          )}
          {listing.num_bathrooms && (
            <span className="flex items-center gap-1">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M5 2a1 1 0 011 1v1h8V3a1 1 0 112 0v1h.5A1.5 1.5 0 0118 5.5v11a1.5 1.5 0 01-1.5 1.5h-13A1.5 1.5 0 012 16.5v-11A1.5 1.5 0 013.5 4H4V3a1 1 0 011-1z" clipRule="evenodd" />
              </svg>
              {listing.num_bathrooms} bath
            </span>
          )}
          <span className="flex items-center gap-1">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
            </svg>
            {listing.floor_area_sqm} sqm
          </span>
        </div>

        <div className="mt-3 pt-3 border-t border-gray-100 flex justify-between items-center text-sm">
          <span className="text-gray-500">
            {listing.remaining_lease_years} yrs lease
          </span>
          <span className="text-gray-400">
            {listing.region}
          </span>
        </div>
      </div>
    </Link>
  );
}

export default ListingCard;
