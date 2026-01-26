import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useListings } from '../hooks/useApi';
import SearchFilters from '../components/SearchFilters';
import ListingCard from '../components/ListingCard';
import Pagination from '../components/Pagination';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import type { FilterParams } from '../types';

function ListingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const initialFilters = useMemo((): FilterParams => ({
    page: parseInt(searchParams.get('page') || '1'),
    limit: 12,
    town: searchParams.get('town') || undefined,
    flatType: searchParams.get('flatType') || undefined,
    minPrice: searchParams.get('minPrice') ? parseInt(searchParams.get('minPrice')!) : undefined,
    maxPrice: searchParams.get('maxPrice') ? parseInt(searchParams.get('maxPrice')!) : undefined,
    minArea: searchParams.get('minArea') ? parseInt(searchParams.get('minArea')!) : undefined,
    maxArea: searchParams.get('maxArea') ? parseInt(searchParams.get('maxArea')!) : undefined,
    listingType: (searchParams.get('listingType') as 'sale' | 'rent') || undefined,
    sortBy: (searchParams.get('sortBy') as FilterParams['sortBy']) || undefined,
    sortOrder: (searchParams.get('sortOrder') as 'asc' | 'desc') || undefined,
    search: searchParams.get('search') || undefined,
  }), [searchParams]);

  const [filters, setFilters] = useState<FilterParams>(initialFilters);

  useEffect(() => {
    setFilters(initialFilters);
  }, [initialFilters]);

  const { data, loading, error, refetch } = useListings(filters);

  const handleFilterChange = (newFilters: FilterParams) => {
    setFilters(newFilters);

    // Update URL params
    const params = new URLSearchParams();
    Object.entries(newFilters).forEach(([key, value]) => {
      if (value !== undefined && value !== '' && key !== 'limit') {
        params.set(key, String(value));
      }
    });
    setSearchParams(params);
  };

  const handlePageChange = (page: number) => {
    handleFilterChange({ ...filters, page });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getPageTitle = () => {
    const parts: string[] = [];

    if (filters.listingType === 'sale') parts.push('For Sale');
    else if (filters.listingType === 'rent') parts.push('For Rent');
    else parts.push('All');

    if (filters.town) parts.push(`in ${filters.town}`);
    if (filters.flatType) parts.push(`- ${filters.flatType}`);

    return `HDB Listings ${parts.join(' ')}`;
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">{getPageTitle()}</h1>

      <SearchFilters filters={filters} onFilterChange={handleFilterChange} />

      {loading ? (
        <LoadingSpinner />
      ) : error ? (
        <ErrorMessage message={error} onRetry={refetch} />
      ) : data?.listings && data.listings.length > 0 ? (
        <>
          <div className="flex justify-between items-center mb-4">
            <p className="text-gray-600">
              Showing {((data.pagination.page - 1) * data.pagination.limit) + 1}-
              {Math.min(data.pagination.page * data.pagination.limit, data.pagination.total)} of{' '}
              {data.pagination.total} listings
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {data.listings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>

          <Pagination
            currentPage={data.pagination.page}
            totalPages={data.pagination.totalPages}
            onPageChange={handlePageChange}
          />
        </>
      ) : (
        <div className="text-center py-12">
          <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">No listings found</h3>
          <p className="text-gray-500 mb-4">Try adjusting your search filters</p>
          <button
            onClick={() => handleFilterChange({ page: 1, limit: 12 })}
            className="btn-primary"
          >
            Clear Filters
          </button>
        </div>
      )}
    </div>
  );
}

export default ListingsPage;
