const mongoose = require('mongoose');
const { AstrologyRule, AstrologySource, AnalysisFramework, Kundali, ValidationMetric, FeedbackItem } = require('../models');
const { getGeminiApi } = require('./llmService');

/**
 * Validation service for the Astrology Knowledge System
 * Manages validation of predictions, accuracy calculation, and rule updates
 */

/**
 * Compare a prediction against a known outcome for a validation case
 * @param {Object} params - Parameters for validation
 * @param {string} params.kundaliId - ID of the Kundali (birth chart) being assessed
 * @param {string} params.category - Category of prediction (e.g., 'Marriage', 'Career')
 * @param {Date} params.predictedStartDate - Start of predicted timeframe
 * @param {Date} params.predictedEndDate - End of predicted timeframe
 * @param {Date} params.actualDate - The actual date when the event occurred
 * @param {string[]} params.ruleIds - Array of rule IDs used in making the prediction
 * @returns {Promise<Object>} - Validation results with accuracy metrics
 */
const validatePrediction = async (params) => {
  const { 
    kundaliId,
    category,
    predictedStartDate,
    predictedEndDate,
    actualDate,
    ruleIds 
  } = params;

  try {
    // Fetch the Kundali to verify it exists
    const kundali = await Kundali.findById(kundaliId);
    if (!kundali) {
      throw new Error(`Kundali ${kundaliId} not found`);
    }

    // Calculate validation metrics
    const metrics = calculateAccuracyMetrics(
      predictedStartDate,
      predictedEndDate,
      actualDate
    );

    // Create a validation record
    const validationMetric = new ValidationMetric({
      kundaliId,
      category,
      predictedStartDate,
      predictedEndDate,
      actualDate,
      temporalAccuracy: metrics.temporalAccuracy,
      isCorrect: metrics.isCorrect,
      deviationInDays: metrics.deviationInDays,
      ruleIds,
      validatedAt: new Date()
    });

    await validationMetric.save();

    // Update confidence scores for rules used in this prediction
    await updateRuleConfidenceScores(ruleIds, metrics.isCorrect);

    return {
      status: 'success',
      validationId: validationMetric._id,
      metrics
    };
  } catch (error) {
    console.error('Error validating prediction:', error);
    throw error;
  }
};

/**
 * Calculate accuracy metrics for a time-based prediction
 * @param {Date} predictedStartDate - Start of predicted timeframe
 * @param {Date} predictedEndDate - End of predicted timeframe
 * @param {Date} actualDate - The actual date when the event occurred
 * @returns {Object} - Object containing accuracy metrics
 */
const calculateAccuracyMetrics = (predictedStartDate, predictedEndDate, actualDate) => {
  // Convert dates to timestamps for comparison
  const predictedStart = new Date(predictedStartDate).getTime();
  const predictedEnd = new Date(predictedEndDate).getTime();
  const actual = new Date(actualDate).getTime();

  // Check if prediction is correct (actual date falls within predicted range)
  const isCorrect = actual >= predictedStart && actual <= predictedEnd;

  // Calculate temporal accuracy (how close prediction was to actual date)
  // Formula: 1 - (deviation / predicted range)
  let temporalAccuracy = 0;
  let deviationInDays = 0;

  if (isCorrect) {
    // If prediction is correct, accuracy is based on how tight the prediction window was
    const rangeInDays = (predictedEnd - predictedStart) / (1000 * 60 * 60 * 24);
    temporalAccuracy = Math.max(0, 1 - (rangeInDays / 365)); // Normalize against 1 year
  } else {
    // If prediction is incorrect, calculate how far off it was
    if (actual < predictedStart) {
      deviationInDays = (predictedStart - actual) / (1000 * 60 * 60 * 24);
    } else {
      deviationInDays = (actual - predictedEnd) / (1000 * 60 * 60 * 24);
    }
    // Temporal accuracy decays with distance from prediction window
    temporalAccuracy = Math.max(0, 1 - (deviationInDays / 365));
  }

  return {
    isCorrect,
    temporalAccuracy,
    deviationInDays
  };
};

/**
 * Process human feedback on a prediction
 * @param {Object} params - Feedback parameters
 * @param {string} params.predictionId - ID of the prediction being evaluated
 * @param {string} params.userId - ID of the user providing feedback
 * @param {boolean} params.isAccurate - Whether the user found the prediction accurate
 * @param {string} params.comment - Optional comment from the user
 * @param {string[]} params.ruleIds - Array of rule IDs used in making the prediction
 * @returns {Promise<Object>} - Result of feedback processing
 */
const processFeedback = async (params) => {
  const {
    predictionId,
    userId,
    isAccurate,
    comment = '',
    ruleIds
  } = params;

  try {
    // Create feedback record
    const feedback = new FeedbackItem({
      predictionId,
      userId,
      isAccurate,
      comment,
      ruleIds,
      createdAt: new Date()
    });

    await feedback.save();

    // Update rule confidence scores based on feedback
    await updateRuleConfidenceScores(ruleIds, isAccurate);

    return {
      status: 'success',
      feedbackId: feedback._id
    };
  } catch (error) {
    console.error('Error processing feedback:', error);
    throw error;
  }
};

/**
 * Update confidence scores for a set of rules based on validation or feedback
 * @param {string[]} ruleIds - Array of rule IDs to update
 * @param {boolean} isCorrect - Whether the prediction was correct
 * @returns {Promise<void>}
 */
const updateRuleConfidenceScores = async (ruleIds, isCorrect) => {
  try {
    const rules = await AstrologyRule.find({ _id: { $in: ruleIds } });

    const updatePromises = rules.map(async (rule) => {
      // Get current confidence or default to 0.5
      let confidence = rule.confidence || 0.5;

      // Adjust confidence based on whether prediction was correct
      // Using exponential moving average approach with 0.1 learning rate
      if (isCorrect) {
        confidence = confidence + 0.1 * (1 - confidence); // Increase confidence
      } else {
        confidence = confidence - 0.1 * confidence; // Decrease confidence
      }

      // Ensure confidence stays within [0.1, 0.99] range (never allow 0 or 1)
      confidence = Math.max(0.1, Math.min(0.99, confidence));

      // Update rule with new confidence score
      return AstrologyRule.findByIdAndUpdate(
        rule._id,
        {
          $set: { confidence },
          $inc: { version: 1 } // Increment version to track changes
        },
        { new: true }
      );
    });

    await Promise.all(updatePromises);
  } catch (error) {
    console.error('Error updating rule confidence scores:', error);
    throw error;
  }
};

/**
 * Calculate benchmark metrics across all validation data
 * @param {Object} params - Parameters for benchmark calculation
 * @param {string} params.category - Optional category to filter by
 * @param {Date} params.startDate - Optional start date for filtering validations
 * @param {Date} params.endDate - Optional end date for filtering validations
 * @returns {Promise<Object>} - Aggregated benchmark metrics
 */
const calculateBenchmarkMetrics = async (params = {}) => {
  const { category, startDate, endDate } = params;

  // Build filter criteria
  const filter = {};
  if (category) filter.category = category;
  if (startDate || endDate) {
    filter.validatedAt = {};
    if (startDate) filter.validatedAt.$gte = new Date(startDate);
    if (endDate) filter.validatedAt.$lte = new Date(endDate);
  }

  try {
    // Aggregate validation metrics
    const results = await ValidationMetric.aggregate([
      { $match: filter },
      {
        $group: {
          _id: null,
          totalPredictions: { $sum: 1 },
          correctPredictions: {
            $sum: { $cond: [{ $eq: ['$isCorrect', true] }, 1, 0] }
          },
          avgTemporalAccuracy: { $avg: '$temporalAccuracy' },
          avgDeviation: { $avg: '$deviationInDays' }
        }
      }
    ]);

    if (results.length === 0) {
      return {
        status: 'success',
        message: 'No validation data found for the specified criteria',
        metrics: {
          accuracy: 0,
          precision: 0,
          recall: 0,
          f1Score: 0,
          avgTemporalAccuracy: 0,
          avgDeviation: 0
        }
      };
    }

    const metrics = results[0];
    const accuracy = metrics.correctPredictions / metrics.totalPredictions;

    // For now, we're treating precision/recall identically to accuracy
    // In a real implementation, you'd need ground truth data for all events
    const precision = accuracy;
    const recall = accuracy;
    const f1Score = precision && recall ? 2 * (precision * recall) / (precision + recall) : 0;

    return {
      status: 'success',
      metrics: {
        totalPredictions: metrics.totalPredictions,
        correctPredictions: metrics.correctPredictions,
        accuracy,
        precision,
        recall,
        f1Score,
        avgTemporalAccuracy: metrics.avgTemporalAccuracy,
        avgDeviation: metrics.avgDeviation
      }
    };
  } catch (error) {
    console.error('Error calculating benchmark metrics:', error);
    throw error;
  }
};

/**
 * Detect and resolve conflicts between astrological rules
 * @param {string} newRuleId - ID of the new rule to check for conflicts
 * @returns {Promise<Object>} - Result of conflict detection and resolution
 */
const detectAndResolveRuleConflicts = async (newRuleId) => {
  try {
    const newRule = await AstrologyRule.findById(newRuleId).populate('sourceRef');
    if (!newRule) {
      throw new Error(`Rule ${newRuleId} not found`);
    }

    // Find potentially conflicting rules (same condition, different effect)
    const potentialConflicts = await AstrologyRule.find({
      _id: { $ne: newRule._id },
      category: newRule.category,
      condition: newRule.condition,
      effect: { $ne: newRule.effect }
    }).populate('sourceRef');

    if (potentialConflicts.length === 0) {
      return {
        status: 'success',
        message: 'No conflicts detected',
        hasConflicts: false
      };
    }

    // Track resolved conflicts
    const resolutionResults = [];

    // Process each conflict
    for (const conflictRule of potentialConflicts) {
      // Get confidence of source materials
      const newRuleSourceConfidence = newRule.sourceRef.confidenceLevel || 0.5;
      const conflictRuleSourceConfidence = conflictRule.sourceRef.confidenceLevel || 0.5;

      // Determine which rule takes precedence based on source confidence
      let resolution = {};
      if (newRuleSourceConfidence > conflictRuleSourceConfidence) {
        // New rule wins - mark conflicting rule as lower confidence
        resolution = {
          winningRuleId: newRule._id,
          losingRuleId: conflictRule._id,
          resolutionMethod: 'source_confidence',
          action: 'adjust_confidence'
        };

        // Reduce confidence of the conflicting rule
        await AstrologyRule.findByIdAndUpdate(
          conflictRule._id,
          {
            $set: { 
              confidence: Math.max(0.1, (conflictRule.confidence || 0.5) * 0.8),
              conflictNotes: `Conflicts with rule ${newRule._id} (higher confidence source)` 
            },
            $inc: { version: 1 }
          }
        );
      } else if (newRuleSourceConfidence < conflictRuleSourceConfidence) {
        // Existing rule wins - adjust new rule confidence
        resolution = {
          winningRuleId: conflictRule._id,
          losingRuleId: newRule._id,
          resolutionMethod: 'source_confidence',
          action: 'adjust_confidence'
        };

        // Reduce confidence of the new rule
        await AstrologyRule.findByIdAndUpdate(
          newRule._id,
          {
            $set: { 
              confidence: Math.max(0.1, (newRule.confidence || 0.5) * 0.8),
              conflictNotes: `Conflicts with rule ${conflictRule._id} (higher confidence source)` 
            },
            $inc: { version: 1 }
          }
        );
      } else {
        // Equal confidence - mark both as potentially conflicting for review
        resolution = {
          winningRuleId: null,
          losingRuleId: null,
          resolutionMethod: 'manual_review_needed',
          action: 'flag_both'
        };

        // Flag both rules for review
        await AstrologyRule.findByIdAndUpdate(
          newRule._id,
          {
            $set: { 
              needsReview: true,
              conflictNotes: `Conflicts with rule ${conflictRule._id} (equal confidence source)` 
            }
          }
        );

        await AstrologyRule.findByIdAndUpdate(
          conflictRule._id,
          {
            $set: { 
              needsReview: true,
              conflictNotes: `Conflicts with rule ${newRule._id} (equal confidence source)` 
            }
          }
        );
      }

      resolutionResults.push(resolution);
    }

    return {
      status: 'success',
      message: `Resolved ${resolutionResults.length} conflicts`,
      hasConflicts: true,
      resolutions: resolutionResults
    };
  } catch (error) {
    console.error('Error detecting and resolving rule conflicts:', error);
    throw error;
  }
};

/**
 * Check for semantic similarity between rules using LLM
 * @param {string} newRuleId - ID of the new rule to check
 * @returns {Promise<Object>} - Results of similarity detection
 */
const detectSemanticRuleSimilarity = async (newRuleId) => {
  try {
    const newRule = await AstrologyRule.findById(newRuleId);
    if (!newRule) {
      throw new Error(`Rule ${newRuleId} not found`);
    }

    // Get a subset of rules in the same category for comparison
    const categoryRules = await AstrologyRule.find({
      _id: { $ne: newRule._id },
      category: newRule.category
    }).limit(20); // Limit to avoid excessive LLM calls

    if (categoryRules.length === 0) {
      return {
        status: 'success',
        message: 'No similar rules to compare',
        similarRules: []
      };
    }

    // Call LLM to analyze semantic similarity
    const callGeminiApi = getGeminiApi();
    if (!callGeminiApi) {
      throw new Error('Gemini API not initialized');
    }

    const prompt = `
    I have a new astrological rule:
    Category: ${newRule.category}
    Condition: ${newRule.condition}
    Effect: ${newRule.effect}
    
    I need to compare it with the following existing rules to determine semantic similarity.
    For each existing rule, give me a similarity score from 0.0 to 1.0, where:
    - 0.0 means completely different
    - 0.3-0.5 means somewhat related
    - 0.7-0.9 means very similar but with nuances
    - 1.0 means essentially identical in meaning
    
    Also provide a brief explanation for each score.
    
    Existing rules:
    ${categoryRules.map((rule, index) => `
    Rule ${index + 1}:
    Category: ${rule.category}
    Condition: ${rule.condition}
    Effect: ${rule.effect}
    `).join('\n')}
    
    Return your analysis as a valid JSON object with this structure:
    {
      "similarities": [
        {
          "ruleId": "rule_id_here",
          "similarityScore": 0.0 to 1.0,
          "explanation": "Brief explanation"
        }
      ]
    }`;

    const llmResponse = await callGeminiApi(prompt);
    
    // Parse response and extract similarity data
    let similarities;
    try {
      // Handle case where response might be wrapped in markdown code blocks
      const jsonStr = llmResponse.replace(/```json\s*|\s*```/g, '');
      const result = JSON.parse(jsonStr);
      similarities = result.similarities;
    } catch (parseError) {
      console.error('Error parsing LLM response:', parseError);
      throw new Error('Failed to parse similarity analysis from LLM');
    }

    // Map similarity scores to original rule IDs
    const similarityResults = similarities.map((sim, index) => ({
      ruleId: categoryRules[index]._id.toString(),
      similarityScore: sim.similarityScore,
      explanation: sim.explanation
    }));

    // Filter for highly similar rules (score >= 0.7)
    const highSimilarityRules = similarityResults.filter(r => r.similarityScore >= 0.7);

    // If highly similar rules found, mark the new rule for review
    if (highSimilarityRules.length > 0) {
      const similarRuleIds = highSimilarityRules.map(r => r.ruleId).join(', ');
      await AstrologyRule.findByIdAndUpdate(
        newRuleId,
        {
          $set: { 
            needsReview: true,
            similarityNotes: `Semantically similar to rules: ${similarRuleIds}` 
          }
        }
      );
    }

    return {
      status: 'success',
      message: `Found ${highSimilarityRules.length} semantically similar rules`,
      similarRules: highSimilarityRules
    };
  } catch (error) {
    console.error('Error detecting semantic rule similarity:', error);
    throw error;
  }
};

/**
 * Run batch validation on a set of famous person data
 * @param {Array} validationDataset - Array of famous person data with known events
 * @returns {Promise<Object>} - Validation results
 */
const runBatchValidation = async (validationDataset) => {
  try {
    const validationResults = [];
    let totalCorrect = 0;

    for (const person of validationDataset) {
      const { kundaliId, knownEvents } = person;
      
      // Skip if no Kundali or events data
      if (!kundaliId || !knownEvents || knownEvents.length === 0) {
        continue;
      }

      // Process each known event for this person
      for (const event of knownEvents) {
        // Make prediction for this event type and Kundali
        const prediction = await generatePrediction(kundaliId, event.category);
        
        // Validate the prediction against known event date
        const validationResult = await validatePrediction({
          kundaliId,
          category: event.category,
          predictedStartDate: prediction.startDate,
          predictedEndDate: prediction.endDate,
          actualDate: event.actualDate,
          ruleIds: prediction.ruleIds
        });

        validationResults.push({
          personName: person.name,
          eventCategory: event.category,
          isCorrect: validationResult.metrics.isCorrect,
          temporalAccuracy: validationResult.metrics.temporalAccuracy
        });

        if (validationResult.metrics.isCorrect) {
          totalCorrect++;
        }
      }
    }

    // Calculate overall accuracy
    const overallAccuracy = validationResults.length > 0 ? 
      totalCorrect / validationResults.length : 0;

    return {
      status: 'success',
      totalValidations: validationResults.length,
      correctPredictions: totalCorrect,
      overallAccuracy,
      results: validationResults
    };
  } catch (error) {
    console.error('Error running batch validation:', error);
    throw error;
  }
};

/**
 * Generate a prediction for a given Kundali and event category
 * This is a placeholder function - in a real implementation, this would
 * call your prediction engine with the appropriate models
 * @param {string} kundaliId - ID of the Kundali
 * @param {string} category - Category of event to predict
 * @returns {Promise<Object>} - Prediction result
 */
const generatePrediction = async (kundaliId, category) => {
  // This is a placeholder implementation
  // In your actual system, this would call your prediction engine
  
  // For demonstration purposes, we'll return a mock prediction
  const now = new Date();
  const startDate = new Date(now);
  startDate.setMonth(now.getMonth() + 3);
  
  const endDate = new Date(startDate);
  endDate.setMonth(startDate.getMonth() + 6);
  
  // In a real implementation, this would identify which rules were used
  const ruleIds = [
    // Mock rule IDs - in real implementation, these would be actual rule IDs
    // used in making the prediction
    mongoose.Types.ObjectId(),
    mongoose.Types.ObjectId()
  ];
  
  return {
    kundaliId,
    category,
    startDate,
    endDate,
    confidence: 0.75,
    ruleIds
  };
};

module.exports = {
  validatePrediction,
  processFeedback,
  calculateBenchmarkMetrics,
  detectAndResolveRuleConflicts,
  detectSemanticRuleSimilarity,
  runBatchValidation
};