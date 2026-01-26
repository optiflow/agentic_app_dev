import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTowns, useFlatTypes, createListing } from '../hooks/useApi';

interface FormData {
  title: string;
  description: string;
  town_id: string;
  flat_type_id: string;
  block: string;
  street_name: string;
  floor_level: string;
  floor_area_sqm: string;
  price: string;
  lease_commence_year: string;
  num_bedrooms: string;
  num_bathrooms: string;
  listing_type: 'sale' | 'rent';
  amenities: string[];
  contact_name: string;
  contact_phone: string;
  contact_email: string;
}

const AMENITY_OPTIONS = [
  'Air Conditioning',
  'Renovated',
  'Fully Furnished',
  'Partial Furnishing',
  'Near MRT',
  'Near Bus Stop',
  'Near Schools',
  'Near Mall',
  'Near Park',
  'Near Hawker',
  'High Floor',
  'Corner Unit',
  'Unblocked View',
  'Good Ventilation',
];

function CreateListingPage() {
  const navigate = useNavigate();
  const { data: towns } = useTowns();
  const { data: flatTypes } = useFlatTypes();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<FormData>({
    title: '',
    description: '',
    town_id: '',
    flat_type_id: '',
    block: '',
    street_name: '',
    floor_level: '',
    floor_area_sqm: '',
    price: '',
    lease_commence_year: '',
    num_bedrooms: '',
    num_bathrooms: '',
    listing_type: 'sale',
    amenities: [],
    contact_name: '',
    contact_phone: '',
    contact_email: '',
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAmenityToggle = (amenity: string) => {
    setFormData((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const listingData = {
        title: formData.title,
        description: formData.description || undefined,
        town_id: parseInt(formData.town_id),
        flat_type_id: parseInt(formData.flat_type_id),
        block: formData.block,
        street_name: formData.street_name,
        floor_level: formData.floor_level || undefined,
        floor_area_sqm: parseFloat(formData.floor_area_sqm),
        price: parseFloat(formData.price),
        lease_commence_year: parseInt(formData.lease_commence_year),
        num_bedrooms: formData.num_bedrooms ? parseInt(formData.num_bedrooms) : undefined,
        num_bathrooms: formData.num_bathrooms ? parseInt(formData.num_bathrooms) : undefined,
        listing_type: formData.listing_type,
        amenities: formData.amenities.length > 0 ? formData.amenities : undefined,
        contact_name: formData.contact_name || undefined,
        contact_phone: formData.contact_phone || undefined,
        contact_email: formData.contact_email || undefined,
      };

      const newListing = await createListing(listingData);
      navigate(`/listings/${newListing.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create listing');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Post New Listing</h1>
      <p className="text-gray-600 mb-8">Fill in the details below to list your HDB flat</p>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Basic Information */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Basic Information</h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Listing Title *
              </label>
              <input
                type="text"
                name="title"
                required
                className="input-field"
                placeholder="e.g., Spacious 4-Room Flat in Tampines"
                value={formData.title}
                onChange={handleChange}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                name="description"
                rows={4}
                className="input-field"
                placeholder="Describe your property..."
                value={formData.description}
                onChange={handleChange}
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Listing Type *
                </label>
                <select
                  name="listing_type"
                  required
                  className="input-field"
                  value={formData.listing_type}
                  onChange={handleChange}
                >
                  <option value="sale">For Sale</option>
                  <option value="rent">For Rent</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Price ($) *
                </label>
                <input
                  type="number"
                  name="price"
                  required
                  min="0"
                  className="input-field"
                  placeholder={formData.listing_type === 'rent' ? 'Monthly rent' : 'Asking price'}
                  value={formData.price}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Property Details */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Property Details</h2>

          <div className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Town *
                </label>
                <select
                  name="town_id"
                  required
                  className="input-field"
                  value={formData.town_id}
                  onChange={handleChange}
                >
                  <option value="">Select Town</option>
                  {towns.map((town) => (
                    <option key={town.id} value={town.id}>
                      {town.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Flat Type *
                </label>
                <select
                  name="flat_type_id"
                  required
                  className="input-field"
                  value={formData.flat_type_id}
                  onChange={handleChange}
                >
                  <option value="">Select Flat Type</option>
                  {flatTypes.map((type) => (
                    <option key={type.id} value={type.id}>
                      {type.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Block *
                </label>
                <input
                  type="text"
                  name="block"
                  required
                  className="input-field"
                  placeholder="e.g., 123A"
                  value={formData.block}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Street Name *
                </label>
                <input
                  type="text"
                  name="street_name"
                  required
                  className="input-field"
                  placeholder="e.g., Tampines Street 21"
                  value={formData.street_name}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Floor Level
                </label>
                <input
                  type="text"
                  name="floor_level"
                  className="input-field"
                  placeholder="e.g., 10-12"
                  value={formData.floor_level}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Floor Area (sqm) *
                </label>
                <input
                  type="number"
                  name="floor_area_sqm"
                  required
                  min="20"
                  max="500"
                  className="input-field"
                  placeholder="e.g., 93"
                  value={formData.floor_area_sqm}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Lease Start Year *
                </label>
                <input
                  type="number"
                  name="lease_commence_year"
                  required
                  min="1960"
                  max={new Date().getFullYear()}
                  className="input-field"
                  placeholder="e.g., 1995"
                  value={formData.lease_commence_year}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Bedrooms
                </label>
                <select
                  name="num_bedrooms"
                  className="input-field"
                  value={formData.num_bedrooms}
                  onChange={handleChange}
                >
                  <option value="">Select</option>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Bathrooms
                </label>
                <select
                  name="num_bathrooms"
                  className="input-field"
                  value={formData.num_bathrooms}
                  onChange={handleChange}
                >
                  <option value="">Select</option>
                  {[1, 2, 3].map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Amenities */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Amenities & Features</h2>

          <div className="flex flex-wrap gap-2">
            {AMENITY_OPTIONS.map((amenity) => (
              <button
                key={amenity}
                type="button"
                onClick={() => handleAmenityToggle(amenity)}
                className={`px-4 py-2 rounded-full border transition-colors ${
                  formData.amenities.includes(amenity)
                    ? 'bg-hdb-blue text-white border-hdb-blue'
                    : 'bg-white text-gray-700 border-gray-300 hover:border-hdb-blue'
                }`}
              >
                {amenity}
              </button>
            ))}
          </div>
        </div>

        {/* Contact Information */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Contact Information</h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Contact Name
              </label>
              <input
                type="text"
                name="contact_name"
                className="input-field"
                placeholder="Your name"
                value={formData.contact_name}
                onChange={handleChange}
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  name="contact_phone"
                  className="input-field"
                  placeholder="e.g., 91234567"
                  value={formData.contact_phone}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  name="contact_email"
                  className="input-field"
                  placeholder="your@email.com"
                  value={formData.contact_email}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex gap-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="btn-secondary flex-1"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary flex-1 disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Create Listing'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default CreateListingPage;
