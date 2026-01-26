const express = require('express');
const db = require('../database');

const router = express.Router();

// GET /api/towns - Get all towns
router.get('/', (req, res) => {
  try {
    const towns = db.prepare(`
      SELECT t.*, COUNT(l.id) as listing_count
      FROM towns t
      LEFT JOIN listings l ON t.id = l.town_id AND l.status = 'active'
      GROUP BY t.id
      ORDER BY t.name
    `).all();

    res.json(towns);
  } catch (error) {
    console.error('Error fetching towns:', error);
    res.status(500).json({ error: 'Failed to fetch towns' });
  }
});

// GET /api/towns/by-region - Get towns grouped by region
router.get('/by-region', (req, res) => {
  try {
    const towns = db.prepare(`
      SELECT t.*, COUNT(l.id) as listing_count
      FROM towns t
      LEFT JOIN listings l ON t.id = l.town_id AND l.status = 'active'
      GROUP BY t.id
      ORDER BY t.region, t.name
    `).all();

    // Group by region
    const grouped = towns.reduce((acc, town) => {
      if (!acc[town.region]) {
        acc[town.region] = [];
      }
      acc[town.region].push(town);
      return acc;
    }, {});

    res.json(grouped);
  } catch (error) {
    console.error('Error fetching towns by region:', error);
    res.status(500).json({ error: 'Failed to fetch towns' });
  }
});

// GET /api/towns/:id - Get single town with listings
router.get('/:id', (req, res) => {
  try {
    const town = db.prepare('SELECT * FROM towns WHERE id = ?').get(req.params.id);

    if (!town) {
      return res.status(404).json({ error: 'Town not found' });
    }

    const listings = db.prepare(`
      SELECT l.*, ft.name as flat_type
      FROM listings l
      JOIN flat_types ft ON l.flat_type_id = ft.id
      WHERE l.town_id = ? AND l.status = 'active'
      ORDER BY l.created_at DESC
      LIMIT 10
    `).all(req.params.id);

    res.json({
      ...town,
      recentListings: listings.map(l => ({
        ...l,
        amenities: l.amenities ? JSON.parse(l.amenities) : [],
        images: l.images ? JSON.parse(l.images) : []
      }))
    });
  } catch (error) {
    console.error('Error fetching town:', error);
    res.status(500).json({ error: 'Failed to fetch town' });
  }
});

module.exports = router;
