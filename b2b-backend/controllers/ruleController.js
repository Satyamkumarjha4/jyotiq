const { AstrologyRule } = require('../models');
const { buildFilterQuery, buildPaginationOptions } = require('../services/utilityService');

/**
 * Update an existing astrology rule.
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 */
const updateRule = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    // Add updatedAt timestamp
    updates.updatedAt = new Date();
    
    const rule = await AstrologyRule.findByIdAndUpdate(
      id, 
      updates, 
      { new: true }
    );
    
    if (!rule) {
      return res.status(404).json({ error: 'Rule not found' });
    }
    
    res.json(rule);
  } catch (error) {
    console.error('Error updating rule:', error);
    res.status(500).json({ error: 'Failed to update rule' });
  }
};

/**
 * Delete an astrology rule.
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 */
const deleteRule = async (req, res) => {
  try {
    const { id } = req.params;
    const rule = await AstrologyRule.findByIdAndDelete(id);
    
    if (!rule) {
      return res.status(404).json({ error: 'Rule not found' });
    }
    
    res.json({ message: 'Rule deleted successfully' });
  } catch (error) {
    console.error('Error deleting rule:', error);
    res.status(500).json({ error: 'Failed to delete rule' });
  }
};

/**
 * Create a new astrology rule.
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 */
const createRule = async (req, res) => {
    try {
      const rule = new AstrologyRule(req.body);
      await rule.save();
      res.status(201).json(rule);
    } catch (error) {
      console.error('Error creating rule:', error);
      res.status(500).json({ error: 'Failed to create rule' });
    }
  };
  
  /**
   * Get all astrology rules with filtering and pagination.
   * @param {Object} req - Express request object.
   * @param {Object} res - Express response object.
   */
  const getRules = async (req, res) => {
    try {
      // Define filter options for rules
      const filterOptions = {
        fieldMappings: {
          // Add any field mappings if needed
        },
        textSearchFields: ['category', 'subCategory', 'conditionDescription', 'effectDescription', 'relatedQuestions', 'tags'],
        arrayFields: ['tags', 'chartsConsidered', 'housesInvolved', 'planetsInvolved', 'karakasInvolved', 'yogasInvolved'],
        dateFields: ['createdAt', 'updatedAt'],
        numberFields: ['confidenceLevel']
      };

      const paginationOptions = {
        defaultLimit: 10,
        maxLimit: 100,
        defaultSortBy: 'category',
        defaultSortOrder: 'asc'
      };

      const query = buildFilterQuery(req.query, filterOptions);
      const { page, limit, skip, sort } = buildPaginationOptions(req.query, paginationOptions);
      
      // Get total count for pagination
      const total = await AstrologyRule.countDocuments(query);
      
      // Execute query with pagination
      const rules = await AstrologyRule.find(query)
        .skip(skip)
        .limit(limit)
        .populate('sourceRef', 'title sourceType confidenceLevel')
        .sort(sort);
      
      res.json({
        total,
        page,
        totalPages: Math.ceil(total / limit),
        limit,
        rules
      });
    } catch (error) {
      console.error('Error fetching rules:', error);
      res.status(500).json({ error: 'Failed to fetch rules' });
    }
  };
  
  /**
   * Get a specific astrology rule by ID.
   * @param {Object} req - Express request object.
   * @param {Object} res - Express response object.
   */
  const getRuleById = async (req, res) => {
    try {
      const rule = await AstrologyRule.findById(req.params.id)
        .populate('sourceRef');
      
      if (!rule) {
        return res.status(404).json({ error: 'Rule not found' });
      }
      
      res.json(rule);
    } catch (error) {
      console.error('Error fetching rule:', error);
      res.status(500).json({ error: 'Failed to fetch rule' });
    }
  };

  /**
   * Get multiple astrology rules by their IDs.
   * @param {Object} req - Express request object.
   * @param {Object} res - Express response object.
   */
  const getRulesByIds = async (req, res) => {
    try {
      const { ids } = req.body;
      
      // Validate input
      if (!ids || !Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({ error: 'Please provide an array of rule IDs' });
      }

      // Validate that all IDs are valid MongoDB ObjectIds
      const mongoose = require('mongoose');
      const invalidIds = ids.filter(id => !mongoose.Types.ObjectId.isValid(id));
      if (invalidIds.length > 0) {
        return res.status(400).json({ 
          error: 'Invalid rule IDs provided', 
          invalidIds 
        });
      }

      // Fetch rules by IDs
      const rules = await AstrologyRule.find({
        _id: { $in: ids }
      })
      .populate('sourceRef', 'title sourceType confidenceLevel')
      .sort({ category: 1, ruleId: 1 });

      // Check if all requested rules were found
      const foundIds = rules.map(rule => rule._id.toString());
      const notFoundIds = ids.filter(id => !foundIds.includes(id));

      const response = {
        rules,
        total: rules.length,
        requested: ids.length,
        found: foundIds.length
      };

      // Include info about missing rules if any
      if (notFoundIds.length > 0) {
        response.notFound = notFoundIds;
        response.message = `${foundIds.length} out of ${ids.length} rules found`;
      }

      res.json(response);
    } catch (error) {
      console.error('Error fetching rules by IDs:', error);
      res.status(500).json({ error: 'Failed to fetch rules by IDs' });
    }
  };
  

module.exports = {
  createRule,
  getRules,
  getRuleById,
  getRulesByIds, // New function
  updateRule,
  deleteRule
};