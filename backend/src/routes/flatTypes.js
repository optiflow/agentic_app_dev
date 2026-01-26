const express = require('express');
const db = require('../database');

const router = express.Router();

// GET /api/flat-types - Get all flat types
router.get('/', (req, res) => {
  try {
    const flatTypes = db.prepare(`
      SELECT ft.*, COUNT(l.id) as listing_count
      FROM flat_types ft
      LEFT JOIN listings l ON ft.id = l.flat_type_id AND l.status = 'active'
      GROUP BY ft.id
      ORDER BY ft.id
    `).all();

    res.json(flatTypes);
  } catch (error) {
    console.error('Error fetching flat types:', error);
    res.status(500).json({ error: 'Failed to fetch flat types' });
  }
});

// GET /api/flat-types/:id - Get single flat type with listings
router.get('/:id', (req, res) => {
  try {
    const flatType = db.prepare('SELECT * FROM flat_types WHERE id = ?').get(req.params.id);

    if (!flatType) {
      return res.status(404).json({ error: 'Flat type not found' });
    }

    const listings = db.prepare(`
      SELECT l.*, t.name as town
      FROM listings l
      JOIN towns t ON l.town_id = t.id
      WHERE l.flat_type_id = ? AND l.status = 'active'
      ORDER BY l.created_at DESC
      LIMIT 10
    `).all(req.params.id);

    res.json({
      ...flatType,
      recentListings: listings.map(l => ({
        ...l,
        amenities: l.amenities ? JSON.parse(l.amenities) : [],
        images: l.images ? JSON.parse(l.images) : []
      }))
    });
  } catch (error) {
    console.error('Error fetching flat type:', error);
    res.status(500).json({ error: 'Failed to fetch flat type' });
  }
});

module.exports = router;
