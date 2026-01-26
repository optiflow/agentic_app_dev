require('dotenv').config();

const express = require('express');
const cors = require('cors');
const db = require('./database');
const listingsRouter = require('./routes/listings');
const townsRouter = require('./routes/towns');
const flatTypesRouter = require('./routes/flatTypes');
const aiSearchRouter = require('./routes/aiSearch');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api/listings', listingsRouter);
app.use('/api/towns', townsRouter);
app.use('/api/flat-types', flatTypesRouter);
app.use('/api/ai', aiSearchRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Statistics endpoint
app.get('/api/stats', (req, res) => {
  try {
    const totalListings = db.prepare('SELECT COUNT(*) as count FROM listings WHERE status = ?').get('active');
    const avgPrice = db.prepare('SELECT AVG(price) as avg FROM listings WHERE status = ? AND listing_type = ?').get('active', 'sale');
    const listingsByTown = db.prepare(`
      SELECT t.name, COUNT(l.id) as count
      FROM towns t
      LEFT JOIN listings l ON t.id = l.town_id AND l.status = 'active'
      GROUP BY t.id
      ORDER BY count DESC
      LIMIT 10
    `).all();
    const listingsByType = db.prepare(`
      SELECT ft.name, COUNT(l.id) as count
      FROM flat_types ft
      LEFT JOIN listings l ON ft.id = l.flat_type_id AND l.status = 'active'
      GROUP BY ft.id
      ORDER BY count DESC
    `).all();

    res.json({
      totalListings: totalListings.count,
      averagePrice: avgPrice.avg ? Math.round(avgPrice.avg) : 0,
      listingsByTown,
      listingsByType
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.listen(PORT, () => {
  console.log(`HDB Listing API server running on port ${PORT}`);
  console.log(`API available at http://localhost:${PORT}/api`);
});
