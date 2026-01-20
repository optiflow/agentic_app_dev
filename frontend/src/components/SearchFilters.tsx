import { useState, useEffect } from 'react';
import { useTowns, useFlatTypes } from '../hooks/useApi';
import type { FilterParams } from '../types';

interface SearchFiltersProps {
  filters: FilterParams;
  onFilterChange: (filters: FilterParams) => void;
}

function SearchFilters({ filters, onFilterChange }: SearchFiltersProps) {
  const { data: towns } = useTowns();
  const { data: flatTypes } = useFlatTypes();
  const [localFilters, setLocalFilters] = useState(filters);
  const [showMoreFilters, setShowMoreFilters] = useState(false);

  useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

  const handleChange = (key: keyof FilterParams, value: string | number | undefined) => {
    const newFilters = { ...localFilters, [key]: value || undefined, page: 1 };
    setLocalFilters(newFilters);
  };

  const handleSearch = () => {
    onFilterChange(localFilters);
  };

  const handleReset = () => {
    const resetFilters: FilterParams = { page: 1, limit: 12 };
    setLocalFilters(resetFilters);
    onFilterChange(resetFilters);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-4 mb-6">
      <div className="grid md:grid-cols-4 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Search
          </label>
          <input
            type="text"
            placeholder="Search by title, street..."
            className="input-field"
            value={localFilters.search || ''}
            onChange={(e) => handleChange('search', e.target.value)}
            onKeyPress={handleKeyPress}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Town
          </label>
          <select
            className="input-field"
            value={localFilters.town || ''}
            onChange={(e) => handleChange('town', e.target.value)}
          >
            <option value="">All Towns</option>
            {towns.map((town) => (
              <option key={town.id} value={town.name}>
                {town.name} ({town.listing_count})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Flat Type
          </label>
          <select
            className="input-field"
            value={localFilters.flatType || ''}
            onChange={(e) => handleChange('flatType', e.target.value)}
          >
            <option value="">All Types</option>
            {flatTypes.map((type) => (
              <option key={type.id} value={type.name}>
                {type.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Listing Type
          </label>
          <select
            className="input-field"
            value={localFilters.listingType || ''}
            onChange={(e) => handleChange('listingType', e.target.value as 'sale' | 'rent' | undefined)}
          >
            <option value="">All</option>
            <option value="sale">For Sale</option>
            <option value="rent">For Rent</option>
          </select>
        </div>
      </div>

      {showMoreFilters && (
        <div className="grid md:grid-cols-4 gap-4 mt-4 pt-4 border-t border-gray-200">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Min Price ($)
            </label>
            <input
              type="number"
              placeholder="Min"
              className="input-field"
              value={localFilters.minPrice || ''}
              onChange={(e) => handleChange('minPrice', e.target.value ? Number(e.target.value) : undefined)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Max Price ($)
            </label>
            <input
              type="number"
              placeholder="Max"
              className="input-field"
              value={localFilters.maxPrice || ''}
              onChange={(e) => handleChange('maxPrice', e.target.value ? Number(e.target.value) : undefined)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Min Area (sqm)
            </label>
            <input
              type="number"
              placeholder="Min"
              className="input-field"
              value={localFilters.minArea || ''}
              onChange={(e) => handleChange('minArea', e.target.value ? Number(e.target.value) : undefined)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Max Area (sqm)
            </label>
            <input
              type="number"
              placeholder="Max"
              className="input-field"
              value={localFilters.maxArea || ''}
              onChange={(e) => handleChange('maxArea', e.target.value ? Number(e.target.value) : undefined)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Sort By
            </label>
            <select
              className="input-field"
              value={localFilters.sortBy || ''}
              onChange={(e) => handleChange('sortBy', e.target.value as FilterParams['sortBy'])}
            >
              <option value="">Latest</option>
              <option value="price">Price</option>
              <option value="area">Area</option>
              <option value="remaining_lease">Lease</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Order
            </label>
            <select
              className="input-field"
              value={localFilters.sortOrder || 'desc'}
              onChange={(e) => handleChange('sortOrder', e.target.value as 'asc' | 'desc')}
            >
              <option value="desc">High to Low</option>
              <option value="asc">Low to High</option>
            </select>
          </div>
        </div>
      )}

      <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-200">
        <button
          type="button"
          className="text-hdb-blue hover:underline text-sm"
          onClick={() => setShowMoreFilters(!showMoreFilters)}
        >
          {showMoreFilters ? 'Less Filters' : 'More Filters'}
        </button>

        <div className="flex gap-2">
          <button
            type="button"
            className="btn-secondary"
            onClick={handleReset}
          >
            Reset
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={handleSearch}
          >
            Search
          </button>
        </div>
      </div>
    </div>
  );
}

export default SearchFilters;
