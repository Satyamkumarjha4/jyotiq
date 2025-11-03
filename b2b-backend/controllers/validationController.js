const validationService = require('../services/validationService');
const validationDatasetService = require('../services/validationDatasetService');
const ruleManagementService = require('../services/ruleManagementService');

/**
 * Controller for validation module
 */

/**
 * Create a new validation dataset
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const createDataset = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({
        status: 'error',
        message: 'Dataset name is required'
      });
    }

    const result = await validationDatasetService.createValidationDataset({
      name,
      description,
      createdBy: req.user.id
    });

    res.status(201).json({
      status: 'success',
      datasetId: result.datasetId
    });
  } catch (error) {
    console.error('Error creating validation dataset:', error);
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

/**
 * List all validation datasets
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const listDatasets = async (req, res) => {
  try {
    // Implementation will depend on data access patterns
    // For now, return a placeholder
    res.status(200).json({
      status: 'success',
      datasets: [] // To be implemented
    });
  } catch (error) {
    console.error('Error listing validation datasets:', error);
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

/**
 * Get a specific validation dataset
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getDataset = async (req, res) => {
  try {
    const { id } = req.params;

    // Implementation will depend on data access patterns
    // For now, return a placeholder
    res.status(200).json({
      status: 'success',
      dataset: { id } // To be implemented
    });
  } catch (error) {
    console.error('Error getting validation dataset:', error);
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

/**
 * Add a case to a validation dataset
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const addCaseToDataset = async (req, res) => {
  try {
    const { id: datasetId } = req.params;
    const { name, kundaliId, knownEvents } = req.body;

    if (!name || !kundaliId || !knownEvents || !Array.isArray(knownEvents)) {
      return res.status(400).json({
        status: 'error',
        message: 'Missing required fields: name, kundaliId, knownEvents (array)'
      });
    }

    const result = await validationDatasetService.addValidationCase({
      datasetId,
      name,
      kundaliId,
      knownEvents
    });

    res.status(201).json({
      status: 'success',
      caseId: result.caseId
    });
  } catch (error) {
    console.error('Error adding case to dataset:', error);
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

/**
 * List cases in a validation dataset
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const listDatasetCases = async (req, res) => {
  try {
    const { id: datasetId } = req.params;

    // Implementation will depend on data access patterns
    // For now, return a placeholder
    res.status(200).json({
      status: 'success',
      cases: [] // To be implemented
    });
  } catch (error) {
    console.error('Error listing dataset cases:', error);
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

/**
 * Delete a validation dataset
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const deleteDataset = async (req, res) => {
  try {
    const { id: datasetId } = req.params;

    // Implementation will depend on data access patterns
    // For now, return a placeholder
    res.status(200).json({
      status: 'success',
      message: 'Dataset deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting dataset:', error);
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

/**
 * Run validation on a dataset
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const validateDataset = async (req, res) => {
  try {
    const { id: datasetId } = req.params;

    const result = await validationDatasetService.runDatasetValidation(datasetId);

    res.status(200).json({
      status: 'success',
      results: result.results
    });
  } catch (error) {
    console.error('Error validating dataset:', error);
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

/**
 * Get metrics for a validation dataset
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getDatasetMetrics = async (req, res) => {
  try {
    const { id: datasetId } = req.params;

    const result = await validationDatasetService.getDatasetMetrics(datasetId);

    res.status(200).json({
      status: 'success',
      metrics: result.metrics
    });
  } catch (error) {
    console.error('Error getting dataset metrics:', error);
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

/**
 * Verify a rule by an expert
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const verifyRule = async (req, res) => {
  try {
    const { id: ruleId } = req.params;
    const { isApproved, comments } = req.body;

    if (typeof isApproved !== 'boolean') {
      return res.status(400).json({
        status: 'error',
        message: 'isApproved field (boolean) is required'
      });
    }

    const result = await ruleManagementService.verifyRuleByExpert({
      ruleId,
      expertId: req.user.id,
      isApproved,
      comments
    });

    res.status(200).json({
      status: 'success',
      rule: result.rule
    });
  } catch (error) {
    console.error('Error verifying rule:', error);
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

/**
 * Add feedback for a rule
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const addRuleFeedback = async (req, res) => {
  try {
    const { id: ruleId } = req.params;
    const { predictionId, isAccurate, comment } = req.body;

    if (!predictionId || typeof isAccurate !== 'boolean') {
      return res.status(400).json({
        status: 'error',
        message: 'predictionId and isAccurate (boolean) are required'
      });
    }

    const result = await validationService.processFeedback({
      predictionId,
      userId: req.user.id,
      isAccurate,
      comment,
      ruleIds: [ruleId]
    });

    res.status(201).json({
      status: 'success',
      feedbackId: result.feedbackId
    });
  } catch (error) {
    console.error('Error adding rule feedback:', error);
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

/**
 * Get feedback history for a rule
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getRuleFeedbackHistory = async (req, res) => {
  try {
    const { id: ruleId } = req.params;

    // Implementation will depend on data access patterns
    // For now, return a placeholder
    res.status(200).json({
      status: 'success',
      feedback: [] // To be implemented
    });
  } catch (error) {
    console.error('Error getting rule feedback:', error);
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

/**
 * Validate a prediction against known outcome
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const validatePrediction = async (req, res) => {
  try {
    const {
      kundaliId,
      category,
      predictedStartDate,
      predictedEndDate,
      actualDate,
      ruleIds
    } = req.body;

    if (!kundaliId || !category || !predictedStartDate || !predictedEndDate || !actualDate || !ruleIds) {
      return res.status(400).json({
        status: 'error',
        message: 'Missing required fields'
      });
    }

    const result = await validationService.validatePrediction({
      kundaliId,
      category,
      predictedStartDate: new Date(predictedStartDate),
      predictedEndDate: new Date(predictedEndDate),
      actualDate: new Date(actualDate),
      ruleIds
    });

    res.status(200).json({
      status: 'success',
      validationId: result.validationId,
      metrics: result.metrics
    });
  } catch (error) {
    console.error('Error validating prediction:', error);
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

/**
 * Get overall system metrics
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getSystemMetrics = async (req, res) => {
  try {
    const { category, startDate, endDate } = req.query;

    const result = await validationService.calculateBenchmarkMetrics({
      category,
      startDate,
      endDate
    });

    res.status(200).json({
      status: 'success',
      metrics: result.metrics
    });
  } catch (error) {
    console.error('Error getting system metrics:', error);
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

/**
 * Add a rule to the blacklist
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const addBlacklistRule = async (req, res) => {
  try {
    const { category, conditionPattern, effectPattern, reason } = req.body;

    if (!category || !conditionPattern || !reason) {
      return res.status(400).json({
        status: 'error',
        message: 'Missing required fields: category, conditionPattern, reason'
      });
    }

    // Implementation will depend on data access patterns
    // For now, return a placeholder
    res.status(201).json({
      status: 'success',
      message: 'Blacklist rule added successfully'
    });
  } catch (error) {
    console.error('Error adding blacklist rule:', error);
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

/**
 * List blacklist rules
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const listBlacklistRules = async (req, res) => {
  try {
    const { category } = req.query;

    // Implementation will depend on data access patterns
    // For now, return a placeholder
    res.status(200).json({
      status: 'success',
      rules: [] // To be implemented
    });
  } catch (error) {
    console.error('Error listing blacklist rules:', error);
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

/**
 * Remove a rule from the blacklist
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const removeBlacklistRule = async (req, res) => {
  try {
    const { id } = req.params;

    // Implementation will depend on data access patterns
    // For now, return a placeholder
    res.status(200).json({
      status: 'success',
      message: 'Blacklist rule removed successfully'
    });
  } catch (error) {
    console.error('Error removing blacklist rule:', error);
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

module.exports = {
  createDataset,
  listDatasets,
  getDataset,
  addCaseToDataset,
  listDatasetCases,
  deleteDataset,
  validateDataset,
  getDatasetMetrics,
  verifyRule,
  addRuleFeedback,
  getRuleFeedbackHistory,
  validatePrediction,
  getSystemMetrics,
  addBlacklistRule,
  listBlacklistRules,
  removeBlacklistRule
};