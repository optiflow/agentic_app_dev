const express = require('express');
const { body, validationResult } = require('express-validator');
const {
  PropertySearchAgent,
  PropertyRecommendationAgent,
  PriceAnalysisAgent
} = require('../agents/propertySearchAgent');
const db = require('../database');

const router = express.Router();

// Store agent instances per session (in production, use Redis or similar)
const agentSessions = new Map();

// Middleware to get or create agent session
const getAgent = (req, res, next) => {
  const sessionId = req.headers['x-session-id'] || 'default';

  if (!agentSessions.has(sessionId)) {
    agentSessions.set(sessionId, {
      searchAgent: new PropertySearchAgent(),
      lastSearch: null,
      conversationHistory: []
    });
  }

  req.agentSession = agentSessions.get(sessionId);
  next();
};

// Validation middleware
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

// POST /api/ai/search - Natural language property search
router.post('/search', [
  body('query').notEmpty().trim().isLength({ min: 3, max: 500 }),
], handleValidationErrors, getAgent, async (req, res) => {
  try {
    const { query } = req.body;
    const { searchAgent, conversationHistory } = req.agentSession;

    // Add to conversation history
    conversationHistory.push({ role: 'user', content: query, timestamp: new Date() });

    // Perform search
    const results = await searchAgent.search(query);

    // Store last search for refinement
    req.agentSession.lastSearch = results;

    // Add response to history
    conversationHistory.push({
      role: 'assistant',
      content: results.summary,
      timestamp: new Date()
    });

    // Keep only last 10 exchanges
    if (conversationHistory.length > 20) {
      conversationHistory.splice(0, 2);
    }

    res.json(results);
  } catch (error) {
    console.error('AI Search error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to process search query',
      message: error.message
    });
  }
});

// POST /api/ai/refine - Refine previous search
router.post('/refine', [
  body('refinement').notEmpty().trim().isLength({ min: 3, max: 500 }),
], handleValidationErrors, getAgent, async (req, res) => {
  try {
    const { refinement } = req.body;
    const { searchAgent, lastSearch } = req.agentSession;

    if (!lastSearch) {
      return res.status(400).json({
        success: false,
        error: 'No previous search to refine. Please start with a search first.'
      });
    }

    const results = await searchAgent.refineSearch(lastSearch, refinement);
    req.agentSession.lastSearch = results;

    res.json(results);
  } catch (error) {
    console.error('AI Refine error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to refine search',
      message: error.message
    });
  }
});

// POST /api/ai/recommend - Get personalized recommendations
router.post('/recommend', [
  body('budget').optional().isNumeric(),
  body('familySize').optional().isInt({ min: 1, max: 10 }),
  body('preferredAreas').optional().isArray(),
  body('workLocation').optional().trim(),
  body('priorities').optional().isArray(),
], handleValidationErrors, async (req, res) => {
  try {
    const agent = new PropertyRecommendationAgent();
    const recommendations = await agent.getRecommendations(req.body);

    if (!recommendations) {
      return res.status(500).json({
        success: false,
        error: 'Failed to generate recommendations'
      });
    }

    res.json({
      success: true,
      recommendations
    });
  } catch (error) {
    console.error('Recommendation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate recommendations',
      message: error.message
    });
  }
});

// GET /api/ai/analyze/:id - Analyze a specific listing's price
router.get('/analyze/:id', async (req, res) => {
  try {
    const listing = db.prepare(`
      SELECT l.*, t.name as town, ft.name as flat_type
      FROM listings l
      JOIN towns t ON l.town_id = t.id
      JOIN flat_types ft ON l.flat_type_id = ft.id
      WHERE l.id = ?
    `).get(req.params.id);

    if (!listing) {
      return res.status(404).json({
        success: false,
        error: 'Listing not found'
      });
    }

    const agent = new PriceAnalysisAgent();
    const analysis = await agent.analyzePricing(listing);

    res.json({
      success: true,
      listing: {
        id: listing.id,
        title: listing.title,
        price: listing.price,
        town: listing.town,
        flat_type: listing.flat_type
      },
      ...analysis
    });
  } catch (error) {
    console.error('Price analysis error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to analyze pricing',
      message: error.message
    });
  }
});

// GET /api/ai/conversation - Get conversation history
router.get('/conversation', getAgent, (req, res) => {
  const { conversationHistory } = req.agentSession;
  res.json({
    success: true,
    history: conversationHistory
  });
});

// DELETE /api/ai/conversation - Clear conversation history
router.delete('/conversation', getAgent, (req, res) => {
  req.agentSession.conversationHistory = [];
  req.agentSession.lastSearch = null;
  res.json({
    success: true,
    message: 'Conversation cleared'
  });
});

// GET /api/ai/suggestions - Get search suggestions
router.get('/suggestions', (req, res) => {
  const suggestions = [
    "4-room flat in Tampines under 500K",
    "3-room for rent in Punggol near MRT",
    "Executive flat with good lease in Bishan",
    "Affordable HDB in the North for young couple",
    "5-room with unblocked view in Sengkang",
    "Family flat near good primary schools in the East",
    "Budget flat under 300K with at least 60 years lease"
  ];

  // Get some dynamic suggestions based on available data
  const popularTowns = db.prepare(`
    SELECT t.name, COUNT(l.id) as count
    FROM towns t
    JOIN listings l ON t.id = l.town_id AND l.status = 'active'
    GROUP BY t.id
    ORDER BY count DESC
    LIMIT 3
  `).all();

  const dynamicSuggestions = popularTowns.map(t =>
    `4-room flat in ${t.name}`
  );

  res.json({
    success: true,
    suggestions: [...dynamicSuggestions, ...suggestions.slice(0, 4)]
  });
});

module.exports = router;
