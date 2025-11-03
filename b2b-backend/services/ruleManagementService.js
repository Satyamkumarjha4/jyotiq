const mongoose = require('mongoose');
const { AstrologyRule, AstrologySource, RawInputData, RuleBlacklist } = require('../models');
const { getGeminiApi } = require('./llmService');
const validationService = require('./validationService');

/**
 * Rule Management Service for the Astrology Knowledge System
 * Handles rule extraction, filtering, overlap detection, and conflict resolution
 */

/**
 * Extract rules from processed raw input using LLM
 * @param {string} rawInputId - ID of the raw input to process
 * @returns {Promise<Object>} - Extraction result
 */
const extractRulesFromRawInput = async (rawInputId) => {
  let source = null;
  
  try {
    const rawInput = await RawInputData.findById(rawInputId);
    if (!rawInput) {
      throw new Error(`Raw input ${rawInputId} not found`);
    }

    // Update status to processing
    rawInput.processedStatus = 'processing';
    await rawInput.save();

    // Get the Gemini API function
    const callGeminiApi = getGeminiApi();
    if (!callGeminiApi) {
      throw new Error('Gemini API not initialized');
    }

    // Process with LLM
    const llmResponse = await callGeminiApi(rawInput.content);
    
    // Validate LLM response structure
    if (!llmResponse || !llmResponse.extracted_rules) {
      throw new Error('Invalid LLM response structure');
    }

    // Create source entry first
    source = new AstrologySource({
      title: `Processed Input ${rawInputId}`,
      sourceType: llmResponse.meta_information?.source_type || 'other',
      author: llmResponse.meta_information?.author,
      publicationYear: llmResponse.meta_information?.publication_year,
      rawText: rawInput.content,
      confidenceLevel: llmResponse.meta_information?.confidence_level || 0.7,
      extractionNotes: llmResponse.meta_information?.extraction_notes,
      processingDate: new Date()
    });
    await source.save();

    // Process each rule with validation before adding
    const results = {
      accepted: [],
      rejected: [],
      needsReview: []
    };

    for (const ruleData of llmResponse.extracted_rules) {
      // Create new rule object
      const rule = new AstrologyRule({
        ruleId: ruleData.rule_id,
        category: ruleData.category,
        subCategory: ruleData.sub_category,
        housesInvolved: ruleData.houses_involved || [],
        planetsInvolved: ruleData.planets_involved || [],
        lagnasInvolved: ruleData.lagnas_involved || [],
        condition: ruleData.condition,
        effect: ruleData.effect,
        triggerCondition: ruleData.trigger_condition,
        predictionTemplate: ruleData.prediction_template,
        timeFrame: ruleData.time_frame,
        confidence: ruleData.confidence || source.confidenceLevel || 0.7,
        version: 1,
        relatedQuestions: ruleData.related_questions || [],
        tags: ruleData.tags || [],
        sourceRef: source._id,
        createdAt: new Date(),
        updatedAt: new Date()
      });

      // Check for exact duplicates
      const exactMatch = await findExactDuplicateRule(rule);
      if (exactMatch) {
        results.rejected.push({
          rule: ruleData,
          reason: 'exact_duplicate',
          matchingRuleId: exactMatch._id
        });
        continue;
      }

      // Check for blacklisted or invalid rules
      const isBlacklisted = await checkBlacklistedRule(rule);
      if (isBlacklisted) {
        results.rejected.push({
          rule: ruleData,
          reason: 'blacklisted',
          details: isBlacklisted.reason
        });
        continue;
      }

      // Validate rule structure and content
      const validationResult = await validateRuleStructure(rule);
      if (!validationResult.isValid) {
        results.rejected.push({
          rule: ruleData,
          reason: 'invalid_structure',
          details: validationResult.reason
        });
        continue;
      }

      // Save the rule
      await rule.save();

      // Check for semantic similarity with existing rules
      const similarityCheck = await validationService.detectSemanticRuleSimilarity(rule._id);
      
      // Check for conflicts with existing rules
      const conflictCheck = await validationService.detectAndResolveRuleConflicts(rule._id);
      
      // Apply any enhancements to the rule (standardization, etc.)
      await enhanceRuleContent(rule._id);

      if (rule.needsReview) {
        const reviewReasons = [];
        
        if (similarityCheck.similarRules.length > 0) {
          reviewReasons.push({
            type: 'semantic_similarity',
            details: similarityCheck.similarRules
          });
        }
        
        if (conflictCheck.hasConflicts) {
          reviewReasons.push({
            type: 'rule_conflict',
            details: conflictCheck.resolutions
          });
        }
        
        results.needsReview.push({
          ruleId: rule._id,
          rule: ruleData,
          reasons: reviewReasons
        });
      } else {
        results.accepted.push({
          ruleId: rule._id,
          rule: ruleData
        });
      }
    }
    // Update raw input status to processed
    rawInput.processedStatus = 'processed';
    rawInput.extractionSource = source._id;
    rawInput.extractionResults = results;
    await rawInput.save();
    return results;
    } catch (error) {
    if (source) {
      await Astrology
Source.findByIdAndDelete(source._id);
    }
    throw new Error(`Error extracting rules: ${error.message}`);
  }
};
/**
 * Check if a rule is blacklisted
 * @param {AstrologyRule} rule - The rule to check
 * @returns {Promise<Object|null>} - Blacklist details or null if not blacklisted
 */
const checkBlacklistedRule = async (rule) => {
  const blacklistedRule = await RuleBlacklist.findOne({
    $or: [
      { ruleId: rule.ruleId },
      { condition: rule.condition },
      { effect: rule.effect }
    ]
  });
  return blacklistedRule ? { reason: blacklistedRule.reason } : null;
};
/**
 * Validate the structure of a rule
 * @param {AstrologyRule} rule - The rule to validate
 * @returns {Promise<Object>} - Validation result
 */
const validateRuleStructure = async (rule) => {
  // Example validation logic
  if (!rule.ruleId || !rule.condition || !rule.effect) {
    return { isValid: false, reason: 'Missing required fields' }
    }
    if (rule.condition.length > 500) {
      return { isValid: false, reason: 'Condition too long' }
    }  
    if (rule.effect.length > 500) {
        return { isValid: false, reason: 'Effect too long' }
        }
    // Add more validation rules as needed
    return { isValid: true }
    };
/**
 * Find exact duplicate rule
 * @param {AstrologyRule} rule - The rule to check
 * @returns {Promise<AstrologyRule|null>} - Duplicate rule or null if not found
 */
const findExactDuplicateRule = async (rule) => {
  const duplicateRule = await AstrologyRule.findOne({
    ruleId: rule.ruleId,
    condition: rule.condition,
    effect: rule.effect
  });
  return duplicateRule;
}
/**
 * Enhance rule content (e.g., standardization, formatting)
 * @param {string} ruleId - ID of the rule to enhance
 * @returns {Promise<void>}
 */
const enhanceRuleContent = async (ruleId) => {
  // Example enhancement logic
  const rule = await AstrologyRule.findById(ruleId);
  if (!rule) {
    throw new Error(`Rule ${ruleId} not found`);
  }
    // Standardize the condition and effect text
    rule.condition = rule.condition.trim().toLowerCase();
    rule.effect = rule.effect.trim().toLowerCase();
    // Add any other enhancements as needed
    await rule.save();
    }
/**
 * Get all rules with optional filtering
 * @param {Object} filter - Filter criteria
 * @returns {Promise<Array<AstrologyRule>>} - List of rules
 */