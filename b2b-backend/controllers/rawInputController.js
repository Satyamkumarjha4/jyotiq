const { 
  RawInputData, 
  // AstrologyRule,
  // AnalysisFramework,
  RuleBlacklist 
} = require('../models');
const { processRawInput, validateRule } = require('../services/processingService');

/**
 * Handle submission of raw text for processing
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const submitRawInput = async (req, res) => {
  try {
    const { title, content, sourceType, tags } = req.body;
    
    if (!content) {
      return res.status(400).json({ error: 'Content is required' });
    }
    
    // Create new raw input entry
    const rawInput = new RawInputData({
      title: title || 'Untitled Input',
      content,
      sourceType: sourceType || 'other',
      tags: tags || [],
      submittedBy: req.user?._id, // If using authentication
      processedStatus: 'pending'
    });
    
    await rawInput.save();
    
    // Initiate processing asynchronously
    processRawInput(rawInput._id)
      .catch(err => console.error(`Background processing error for ${rawInput._id}: ${err.message}`));
    
    res.status(201).json({
      success: true,
      message: 'Raw input submitted for processing',
      rawInputId: rawInput._id,
      status: 'pending'
    });
  } catch (error) {
    console.error('Error submitting raw input:', error);
    res.status(500).json({ error: 'Failed to submit raw input for processing' });
  }
};

/**
 * Get processing status of a raw input
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getRawInputStatus = async (req, res) => {
  try {
    const { id } = req.params;
    
    const rawInput = await RawInputData.findById(id)
      .select('title processedStatus processingNotes processedAt extractedRules extractedFrameworks');
    
    if (!rawInput) {
      return res.status(404).json({ error: 'Raw input not found' });
    }
    
    res.json({
      success: true,
      data: rawInput
    });
  } catch (error) {
    console.error('Error getting raw input status:', error);
    res.status(500).json({ error: 'Failed to get raw input status' });
  }
};

/**
 * Get processing history of all raw inputs
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getProcessingHistory = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;
    
    // Get total count
    const total = await RawInputData.countDocuments({});
    
    // Fetch raw inputs with pagination, sorted by creation date (newest first)
    const rawInputs = await RawInputData.find({})
      .select('title content processedStatus processingNotes createdAt processedAt extractedRules extractedFrameworks')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    res.json({
      success: true,
      data: rawInputs,
      pagination: {
        total,
        page: parseInt(page),
        totalPages: Math.ceil(total / limit),
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error getting processing history:', error);
    res.status(500).json({ error: 'Failed to get processing history' });
  }
};

/**
 * Process a raw input immediately and return results
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const processRawInputNow = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Verify raw input exists
    const rawInput = await RawInputData.findById(id);
    if (!rawInput) {
      return res.status(404).json({ error: 'Raw input not found' });
    }
    
    // Check if already processed
    if (rawInput.processedStatus === 'processed') {
      return res.json({
        success: true,
        message: 'Raw input already processed',
        rawInputId: rawInput._id,
        status: rawInput.processedStatus,
        results: {
          ruleCount: rawInput.extractedRules.length,
          frameworkCount: rawInput.extractedFrameworks.length
        }
      });
    }
    
    // Process immediately
    const results = await processRawInput(id);
    
    res.json({
      success: true,
      message: 'Raw input processed successfully',
      rawInputId: id,
      status: 'processed',
      results
    });
  } catch (error) {
    console.error('Error processing raw input:', error);
    res.status(500).json({ error: 'Failed to process raw input' });
  }
};

/**
 * Get results of a processed raw input
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getRawInputResults = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Find raw input with populated rules and frameworks
    const rawInput = await RawInputData.findById(id)
      .populate('extractedRules')
      .populate('extractedFrameworks');
    
    if (!rawInput) {
      return res.status(404).json({ error: 'Raw input not found' });
    }
    
    if (rawInput.processedStatus !== 'processed') {
      return res.json({
        success: true,
        status: rawInput.processedStatus,
        message: 'Raw input is not fully processed yet',
      });
    }
    
    res.json({
      success: true,
      status: rawInput.processedStatus,
      rawInput: {
        _id: rawInput._id,
        title: rawInput.title,
        processedAt: rawInput.processedAt,
        processingNotes: rawInput.processingNotes
      },
      rules: rawInput.extractedRules,
      frameworks: rawInput.extractedFrameworks
    });
  } catch (error) {
    console.error('Error getting raw input results:', error);
    res.status(500).json({ error: 'Failed to get raw input results' });
  }
};

/**
 * Add a rule to the blacklist
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const addRuleToBlacklist = async (req, res) => {
  try {
    const { category, conditionPattern, effectPattern, reason } = req.body;
    
    if (!category || !conditionPattern || !reason) {
      return res.status(400).json({ error: 'Category, conditionPattern, and reason are required' });
    }
    
    const blacklistedRule = new RuleBlacklist({
      category,
      conditionPattern,
      effectPattern,
      reason,
      addedBy: req.user?._id, // If using authentication
      source: req.body.source || 'Manual entry'
    });
    
    await blacklistedRule.save();
    
    res.status(201).json({
      success: true,
      message: 'Rule added to blacklist',
      blacklistedRule
    });
  } catch (error) {
    console.error('Error adding rule to blacklist:', error);
    res.status(500).json({ error: 'Failed to add rule to blacklist' });
  }
};

/**
 * Validate a rule against blacklist and duplicates
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const validateAstrologyRule = async (req, res) => {
  try {
    const ruleData = req.body;
    
    if (!ruleData.category || !ruleData.conditionDescription || !ruleData.effectDescription) {
      return res.status(400).json({ 
        error: 'Category, conditionDescription, and effectDescription are required' 
      });
    }
    
    const validationResult = await validateRule(ruleData);
    
    res.json({
      success: true,
      isValid: validationResult.isValid,
      ...validationResult
    });
  } catch (error) {
    console.error('Error validating rule:', error);
    res.status(500).json({ error: 'Failed to validate rule' });
  }
};

/**
 * Get all blacklisted rule patterns
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getBlacklistedRules = async (req, res) => {
  try {
    const blacklistedRules = await RuleBlacklist.find({})
      .sort({ createdAt: -1 });
    
    res.json({
      success: true,
      data: blacklistedRules
    });
  } catch (error) {
    console.error('Error getting blacklisted rules:', error);
    res.status(500).json({ error: 'Failed to get blacklisted rules' });
  }
};

module.exports = {
  submitRawInput,
  getRawInputStatus,
  getProcessingHistory, // New function
  processRawInputNow,
  getRawInputResults,
  addRuleToBlacklist,
  validateAstrologyRule,
  getBlacklistedRules
};