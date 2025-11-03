const express = require('express');
const { search, getMetadata } = require('../controllers/searchController');
const searchService = require('../services/searchService');
const router = express.Router();

// Search API - combined search across rules and frameworks
router.get('/', search);

// Get metadata for filtering options
router.get('/metadata', getMetadata);



// Semantic search endpoint
router.post('/semantic', async (req, res) => {
  try {
    const { query, userChart, options } = req.body;

    if (!query) {
      return res.status(400).json({ error: 'Query is required' });
    }

    const results = await searchService.semanticSearch(query, {
      userChart,
      ...options,
    });

    res.json(results);
  } catch (error) {
    console.error('Error in semantic search:', error);
    res.status(500).json({ error: 'Failed to perform semantic search' });
  }
});

// Get rules for user's chart
router.post('/chart-rules', async (req, res) => {
  try {
    const { userChart, topic } = req.body;

    if (!userChart) {
      return res.status(400).json({ error: 'User chart is required' });
    }

    const results = await searchService.getRulesForUserChart(userChart, topic);

    res.json({
      success: true,
      totalResults: results.length,
      rules: results,
    });
  } catch (error) {
    console.error('Error getting chart rules:', error);
    res.status(500).json({ error: 'Failed to get rules for chart' });
  }
});

module.exports = router;