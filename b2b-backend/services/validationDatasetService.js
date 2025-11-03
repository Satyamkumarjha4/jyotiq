const mongoose = require('mongoose');
const { ValidationDataset, ValidationCase, Kundali } = require('../models');
const validationService = require('./validationService');

/**
 * Service for managing validation datasets and running benchmarks
 */

/**
 * Create a new validation dataset
 * @param {Object} params - Dataset parameters
 * @param {string} params.name - Name of the dataset
 * @param {string} params.description - Description of the dataset
 * @param {string} params.createdBy - ID of the user creating the dataset
 * @returns {Promise<Object>} - Created dataset
 */
const createValidationDataset = async (params) => {
  const { name, description, createdBy } = params;
  
  try {
    const dataset = new ValidationDataset({
      name,
      description,
      createdBy,
      createdAt: new Date(),
      updatedAt: new Date()
    });
    
    await dataset.save();
    
    return {
      status: 'success',
      datasetId: dataset._id
    };
  } catch (error) {
    console.error('Error creating validation dataset:', error);
    throw error;
  }
};

/**
 * Add a validation case to a dataset
 * @param {Object} params - Case parameters
 * @param {string} params.datasetId - ID of the dataset to add to
 * @param {string} params.name - Name of the case (usually person's name)
 * @param {string} params.kundaliId - ID of the Kundali for this case
 * @param {Array} params.knownEvents - Array of known life events
 * @returns {Promise<Object>} - Created validation case
 */
const addValidationCase = async (params) => {
  const { datasetId, name, kundaliId, knownEvents } = params;
  
  try {
    // Check if dataset exists
    const dataset = await ValidationDataset.findById(datasetId);
    if (!dataset) {
      throw new Error(`Dataset ${datasetId} not found`);
    }
    
    // Check if Kundali exists
    const kundali = await Kundali.findById(kundaliId);
    if (!kundali) {
      throw new Error(`Kundali ${kundaliId} not found`);
    }
    
    // Validate that each event has required fields
    knownEvents.forEach((event, index) => {
      if (!event.category) {
        throw new Error(`Event ${index} missing category`);
      }
      if (!event.actualDate) {
        throw new Error(`Event ${index} missing actualDate`);
      }
    });
    
    // Create validation case
    const validationCase = new ValidationCase({
      datasetId,
      name,
      kundaliId,
      knownEvents: knownEvents.map(event => ({
        category: event.category,
        subcategory: event.subcategory || '',
        actualDate: new Date(event.actualDate),
        details: event.details || ''
      })),
      createdAt: new Date()
    });
    
    await validationCase.save();
    
    // Update dataset with reference to this case
    await ValidationDataset.findByIdAndUpdate(
      datasetId,
      { 
        $push: { cases: validationCase._id },
        $set: { updatedAt: new Date() }
      }
    );
    
    return {
      status: 'success',
      caseId: validationCase._id
    };
  } catch (error) {
    console.error('Error adding validation case:', error);
    throw error;
  }
};

/**
 * Run validation on a specific dataset
 * @param {string} datasetId - ID of the dataset to validate
 * @returns {Promise<Object>} - Validation results
 */
const runDatasetValidation = async (datasetId) => {
  try {
    // Get dataset with populated cases
    const dataset = await ValidationDataset.findById(datasetId)
      .populate({
        path: 'cases',
        model: 'ValidationCase'
      });
    
    if (!dataset) {
      throw new Error(`Dataset ${datasetId} not found`);
    }
    
    if (dataset.cases.length === 0) {
      return {
        status: 'success',
        message: 'No cases to validate in this dataset',
        results: {
          totalCases: 0,
          validCases: 0,
          metrics: {}
        }
      };
    }
    
    // Convert dataset to format expected by batch validation
    const validationData = dataset.cases.map(vCase => ({
      name: vCase.name,
      kundaliId: vCase.kundaliId,
      knownEvents: vCase.knownEvents.map(event => ({
        category: event.category,
        actualDate: event.actualDate
      }))
    }));
    
    // Run batch validation
    const validationResults = await validationService.runBatchValidation(validationData);
    
    // Update dataset with validation results
    await ValidationDataset.findByIdAndUpdate(
      datasetId,
      {
        $set: {
          lastValidated: new Date(),
          validationResults: {
            totalCases: validationResults.totalValidations,
            correctPredictions: validationResults.correctPredictions,
            overallAccuracy: validationResults.overallAccuracy,
            details: validationResults.results
          }
        }
      }
    );
    
    return {
      status: 'success',
      results: validationResults
    };
  } catch (error) {
    console.error('Error running dataset validation:', error);
    throw error;
  }
};

/**
 * Get validation metrics for a dataset
 * @param {string} datasetId - ID of the dataset
 * @returns {Promise<Object>} - Validation metrics
 */
const getDatasetMetrics = async (datasetId) => {
  try {
    const dataset = await ValidationDataset.findById(datasetId);
    if (!dataset) {
      throw new Error(`Dataset ${datasetId} not found`);
    }
    
    if (!dataset.lastValidated) {
      return {
        status: 'success',
        message: 'Dataset has not been validated yet',
        metrics: null
      };
    }
    
    // Calculate metrics by category
    const categoryBreakdown = {};
    if (dataset.validationResults && dataset.validationResults.details) {
      dataset.validationResults.details.forEach(detail => {
        const category = detail.eventCategory;
        
        if (!categoryBreakdown[category]) {
          categoryBreakdown[category] = {
            total: 0,
            correct: 0,
            accuracy: 0
          };
        }
        
        categoryBreakdown[category].total += 1;
        if (detail.isCorrect) {
          categoryBreakdown[category].correct += 1;
        }
      });
      
      // Calculate accuracy for each category
      Object.keys(categoryBreakdown).forEach(category => {
        const data = categoryBreakdown[category];
        data.accuracy = data.total > 0 ? data.correct / data.total : 0;
      });
    }
    
    return {
      status: 'success',
      metrics: {
        lastValidated: dataset.lastValidated,
        overallAccuracy: dataset.validationResults?.overallAccuracy || 0,
        totalCases: dataset.validationResults?.totalCases || 0,
        correctPredictions: dataset.validationResults?.correctPredictions || 0,
        categoryBreakdown
      }
    };
  } catch (error) {
    console.error('Error getting dataset metrics:', error);
    throw error;
  }
};

module.exports = {
  createValidationDataset,
  addValidationCase,
  runDatasetValidation,
  getDatasetMetrics
};