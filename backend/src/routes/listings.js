const express = require('express');
const { body, query, validationResult } = require('express-validator');
const { v4: uuidv4 } = require('uuid');
const db = require('../database');

const router = express.Router();

// Validation middleware
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

// GET /api/listings - Get all listings with filters
router.get('/', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('town').optional().isString(),
  query('flatType').optional().isString(),
  query('minPrice').optional().isNumeric(),
  query('maxPrice').optional().isNumeric(),
  query('minArea').optional().isNumeric(),
  query('maxArea').optional().isNumeric(),
  query('listingType').optional().isIn(['sale', 'rent']),
  query('sortBy').optional().isIn(['price', 'area', 'created_at', 'remaining_lease']),
  query('sortOrder').optional().isIn(['asc', 'desc']),
  query('search').optional().isString(),
], handleValidationErrors, (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const offset = (page - 1) * limit;

    let whereConditions = ['l.status = ?'];
    let params = ['active'];

    // Apply filters
    if (req.query.town) {
      whereConditions.push('t.name = ?');
      params.push(req.query.town);
    }

    if (req.query.flatType) {
      whereConditions.push('ft.name = ?');
      params.push(req.query.flatType);
    }

    if (req.query.minPrice) {
      whereConditions.push('l.price >= ?');
      params.push(parseFloat(req.query.minPrice));
    }

    if (req.query.maxPrice) {
      whereConditions.push('l.price <= ?');
      params.push(parseFloat(req.query.maxPrice));
    }

    if (req.query.minArea) {
      whereConditions.push('l.floor_area_sqm >= ?');
      params.push(parseFloat(req.query.minArea));
    }

    if (req.query.maxArea) {
      whereConditions.push('l.floor_area_sqm <= ?');
      params.push(parseFloat(req.query.maxArea));
    }

    if (req.query.listingType) {
      whereConditions.push('l.listing_type = ?');
      params.push(req.query.listingType);
    }

    if (req.query.search) {
      whereConditions.push('(l.title LIKE ? OR l.street_name LIKE ? OR l.block LIKE ?)');
      const searchTerm = `%${req.query.search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    const whereClause = whereConditions.join(' AND ');

    // Sorting
    const sortBy = req.query.sortBy || 'created_at';
    const sortOrder = req.query.sortOrder || 'desc';
    const sortColumn = {
      'price': 'l.price',
      'area': 'l.floor_area_sqm',
      'created_at': 'l.created_at',
      'remaining_lease': 'l.remaining_lease_years'
    }[sortBy] || 'l.created_at';

    // Get total count
    const countQuery = `
      SELECT COUNT(*) as total
      FROM listings l
      JOIN towns t ON l.town_id = t.id
      JOIN flat_types ft ON l.flat_type_id = ft.id
      WHERE ${whereClause}
    `;
    const totalCount = db.prepare(countQuery).get(...params);

    // Get listings
    const listingsQuery = `
      SELECT
        l.id,
        l.title,
        l.description,
        t.name as town,
        t.region,
        ft.name as flat_type,
        l.block,
        l.street_name,
        l.floor_level,
        l.unit_number,
        l.floor_area_sqm,
        l.price,
        l.lease_commence_year,
        l.remaining_lease_years,
        l.num_bedrooms,
        l.num_bathrooms,
        l.listing_type,
        l.status,
        l.amenities,
        l.images,
        l.contact_name,
        l.contact_phone,
        l.contact_email,
        l.created_at,
        l.updated_at
      FROM listings l
      JOIN towns t ON l.town_id = t.id
      JOIN flat_types ft ON l.flat_type_id = ft.id
      WHERE ${whereClause}
      ORDER BY ${sortColumn} ${sortOrder.toUpperCase()}
      LIMIT ? OFFSET ?
    `;

    const listings = db.prepare(listingsQuery).all(...params, limit, offset);

    // Parse JSON fields
    const parsedListings = listings.map(listing => ({
      ...listing,
      amenities: listing.amenities ? JSON.parse(listing.amenities) : [],
      images: listing.images ? JSON.parse(listing.images) : []
    }));

    res.json({
      listings: parsedListings,
      pagination: {
        page,
        limit,
        total: totalCount.total,
        totalPages: Math.ceil(totalCount.total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching listings:', error);
    res.status(500).json({ error: 'Failed to fetch listings' });
  }
});

// GET /api/listings/:id - Get single listing
router.get('/:id', (req, res) => {
  try {
    const listing = db.prepare(`
      SELECT
        l.*,
        t.name as town,
        t.region,
        ft.name as flat_type,
        ft.description as flat_type_description
      FROM listings l
      JOIN towns t ON l.town_id = t.id
      JOIN flat_types ft ON l.flat_type_id = ft.id
      WHERE l.id = ?
    `).get(req.params.id);

    if (!listing) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    res.json({
      ...listing,
      amenities: listing.amenities ? JSON.parse(listing.amenities) : [],
      images: listing.images ? JSON.parse(listing.images) : []
    });
  } catch (error) {
    console.error('Error fetching listing:', error);
    res.status(500).json({ error: 'Failed to fetch listing' });
  }
});

// POST /api/listings - Create new listing
router.post('/', [
  body('title').notEmpty().trim().isLength({ max: 200 }),
  body('description').optional().trim(),
  body('town_id').isInt(),
  body('flat_type_id').isInt(),
  body('block').notEmpty().trim(),
  body('street_name').notEmpty().trim(),
  body('floor_level').optional().trim(),
  body('unit_number').optional().trim(),
  body('floor_area_sqm').isFloat({ min: 20, max: 500 }),
  body('price').isFloat({ min: 0 }),
  body('lease_commence_year').isInt({ min: 1960, max: new Date().getFullYear() }),
  body('remaining_lease_years').optional().isInt({ min: 0, max: 99 }),
  body('num_bedrooms').optional().isInt({ min: 0, max: 10 }),
  body('num_bathrooms').optional().isInt({ min: 0, max: 5 }),
  body('listing_type').isIn(['sale', 'rent']),
  body('amenities').optional().isArray(),
  body('images').optional().isArray(),
  body('contact_name').optional().trim(),
  body('contact_phone').optional().trim(),
  body('contact_email').optional().isEmail(),
], handleValidationErrors, (req, res) => {
  try {
    const id = uuidv4();
    const {
      title, description, town_id, flat_type_id, block, street_name,
      floor_level, unit_number, floor_area_sqm, price, lease_commence_year,
      remaining_lease_years, num_bedrooms, num_bathrooms, listing_type,
      amenities, images, contact_name, contact_phone, contact_email
    } = req.body;

    // Calculate remaining lease if not provided
    const calculatedRemainingLease = remaining_lease_years ||
      (99 - (new Date().getFullYear() - lease_commence_year));

    const stmt = db.prepare(`
      INSERT INTO listings (
        id, title, description, town_id, flat_type_id, block, street_name,
        floor_level, unit_number, floor_area_sqm, price, lease_commence_year,
        remaining_lease_years, num_bedrooms, num_bathrooms, listing_type,
        amenities, images, contact_name, contact_phone, contact_email
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      id, title, description || null, town_id, flat_type_id, block, street_name,
      floor_level || null, unit_number || null, floor_area_sqm, price, lease_commence_year,
      calculatedRemainingLease, num_bedrooms || null, num_bathrooms || null, listing_type,
      amenities ? JSON.stringify(amenities) : null,
      images ? JSON.stringify(images) : null,
      contact_name || null, contact_phone || null, contact_email || null
    );

    const newListing = db.prepare(`
      SELECT l.*, t.name as town, ft.name as flat_type
      FROM listings l
      JOIN towns t ON l.town_id = t.id
      JOIN flat_types ft ON l.flat_type_id = ft.id
      WHERE l.id = ?
    `).get(id);

    res.status(201).json({
      ...newListing,
      amenities: newListing.amenities ? JSON.parse(newListing.amenities) : [],
      images: newListing.images ? JSON.parse(newListing.images) : []
    });
  } catch (error) {
    console.error('Error creating listing:', error);
    res.status(500).json({ error: 'Failed to create listing' });
  }
});

// PUT /api/listings/:id - Update listing
router.put('/:id', [
  body('title').optional().trim().isLength({ max: 200 }),
  body('description').optional().trim(),
  body('town_id').optional().isInt(),
  body('flat_type_id').optional().isInt(),
  body('block').optional().trim(),
  body('street_name').optional().trim(),
  body('floor_level').optional().trim(),
  body('unit_number').optional().trim(),
  body('floor_area_sqm').optional().isFloat({ min: 20, max: 500 }),
  body('price').optional().isFloat({ min: 0 }),
  body('lease_commence_year').optional().isInt({ min: 1960, max: new Date().getFullYear() }),
  body('remaining_lease_years').optional().isInt({ min: 0, max: 99 }),
  body('num_bedrooms').optional().isInt({ min: 0, max: 10 }),
  body('num_bathrooms').optional().isInt({ min: 0, max: 5 }),
  body('listing_type').optional().isIn(['sale', 'rent']),
  body('status').optional().isIn(['active', 'pending', 'sold', 'rented', 'inactive']),
  body('amenities').optional().isArray(),
  body('images').optional().isArray(),
  body('contact_name').optional().trim(),
  body('contact_phone').optional().trim(),
  body('contact_email').optional().isEmail(),
], handleValidationErrors, (req, res) => {
  try {
    const existing = db.prepare('SELECT * FROM listings WHERE id = ?').get(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    const updates = { ...req.body };
    if (updates.amenities) {
      updates.amenities = JSON.stringify(updates.amenities);
    }
    if (updates.images) {
      updates.images = JSON.stringify(updates.images);
    }

    const fields = Object.keys(updates).filter(key => updates[key] !== undefined);
    if (fields.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    const setClause = fields.map(field => `${field} = ?`).join(', ');
    const values = fields.map(field => updates[field]);

    db.prepare(`
      UPDATE listings
      SET ${setClause}, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(...values, req.params.id);

    const updated = db.prepare(`
      SELECT l.*, t.name as town, ft.name as flat_type
      FROM listings l
      JOIN towns t ON l.town_id = t.id
      JOIN flat_types ft ON l.flat_type_id = ft.id
      WHERE l.id = ?
    `).get(req.params.id);

    res.json({
      ...updated,
      amenities: updated.amenities ? JSON.parse(updated.amenities) : [],
      images: updated.images ? JSON.parse(updated.images) : []
    });
  } catch (error) {
    console.error('Error updating listing:', error);
    res.status(500).json({ error: 'Failed to update listing' });
  }
});

// DELETE /api/listings/:id - Delete listing
router.delete('/:id', (req, res) => {
  try {
    const existing = db.prepare('SELECT * FROM listings WHERE id = ?').get(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    db.prepare('DELETE FROM listings WHERE id = ?').run(req.params.id);
    res.json({ message: 'Listing deleted successfully' });
  } catch (error) {
    console.error('Error deleting listing:', error);
    res.status(500).json({ error: 'Failed to delete listing' });
  }
});

module.exports = router;
