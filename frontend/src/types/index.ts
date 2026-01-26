export interface Listing {
  id: string;
  title: string;
  description: string;
  town: string;
  region: string;
  flat_type: string;
  block: string;
  street_name: string;
  floor_level: string | null;
  unit_number: string | null;
  floor_area_sqm: number;
  price: number;
  lease_commence_year: number;
  remaining_lease_years: number;
  num_bedrooms: number | null;
  num_bathrooms: number | null;
  listing_type: 'sale' | 'rent';
  status: 'active' | 'pending' | 'sold' | 'rented' | 'inactive';
  amenities: string[];
  images: string[];
  contact_name: string | null;
  contact_phone: string | null;
  contact_email: string | null;
  created_at: string;
  updated_at: string;
}

export interface Town {
  id: number;
  name: string;
  region: string;
  listing_count: number;
}

export interface FlatType {
  id: number;
  name: string;
  description: string;
  listing_count: number;
}

export interface ListingsResponse {
  listings: Listing[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface FilterParams {
  page?: number;
  limit?: number;
  town?: string;
  flatType?: string;
  minPrice?: number;
  maxPrice?: number;
  minArea?: number;
  maxArea?: number;
  listingType?: 'sale' | 'rent';
  sortBy?: 'price' | 'area' | 'created_at' | 'remaining_lease';
  sortOrder?: 'asc' | 'desc';
  search?: string;
}

export interface Stats {
  totalListings: number;
  averagePrice: number;
  listingsByTown: { name: string; count: number }[];
  listingsByType: { name: string; count: number }[];
}
