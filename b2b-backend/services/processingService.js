const { 
  AstrologyRule, 
  AstrologySource, 
  AnalysisFramework, 
  RawInputData,
  RuleBlacklist,
} = require('../models');
const { getGeminiApi, checkBlacklistedRule, findExactDuplicateRule } = require('./llmService');
const { mapSourceType } = require('./utilityService');
const vectorService = require('./vectorService');

/**
 * Process raw astrological text input and extract structured data with rule assignments.
 * @param {string} rawInputId - The ID of the raw input to process.
 * @returns {Promise<Object>} - Processing result.
 */
const processRawInput = async (rawInputId) => {
  let source = null;

  console.log(`🚀 Starting processing for RawInput ID: ${rawInputId}`);

  try {
    const rawInput = await RawInputData.findById(rawInputId);
    if (!rawInput) {
      throw new Error(`Raw input ${rawInputId} not found`);
    }

    console.log(`📝 Raw input fetched: "${rawInput.title}"`);

    rawInput.processedStatus = 'processing';
    await rawInput.save();
    console.log(`🔄 Updated RawInput status to 'processing'`);

    const callGeminiApi = getGeminiApi();
    if (!callGeminiApi) {
      throw new Error('Gemini API not initialized');
    }

    console.log(`🤖 Calling Gemini API with raw content`);
    const llmResponse = await callGeminiApi(rawInput.content);

    if (!llmResponse || !llmResponse.extracted_rules) {
      throw new Error('Invalid LLM response structure');
    }

    console.log(`✅ LLM response received with ${llmResponse.extracted_rules.length} rules`);

    // Create source document
    source = new AstrologySource({
      title: rawInput.title || `Processed Input ${rawInputId}`,
      sourceType: mapSourceType(llmResponse.meta_information?.source_type || 'other'),
      rawText: rawInput.content,
      confidenceLevel: llmResponse.meta_information?.confidence_level || 0.7,
      extractionNotes: llmResponse.meta_information?.extraction_notes,
      processingDate: new Date(),
    });
    await source.save();
    console.log(`📌 Source document created with ID: ${source._id}`);

    // Load validation data
    const blacklistedPatterns = await RuleBlacklist.find({}).lean();
    console.log(`📋 Loaded ${blacklistedPatterns.length} blacklisted rule patterns`);

    const extractedCategories = [...new Set(llmResponse.extracted_rules.map(rule => rule.category))];
    const existingRules = await AstrologyRule.find({
      category: { $in: extractedCategories },
    }).lean();
    console.log(`📚 Loaded ${existingRules.length} existing rules for duplicate checking`);

    const validationResults = {
      total: llmResponse.extracted_rules.length,
      saved: 0,
      blacklisted: 0,
      duplicates: 0,
      errors: 0,
    };

    // Process and validate rules first
    console.log(`🔍 Processing and validating ${llmResponse.extracted_rules.length} rules...`);
    
    const processedRules = new Map(); // rule_id -> saved rule object
    const ruleIdMapping = new Map(); // original rule_id -> MongoDB ObjectId

    const rulePromises = llmResponse.extracted_rules.map(async (ruleData, index) => {
      try {
        console.log(`🔍 Processing rule #${index + 1}: ${ruleData.rule_id || 'No ID'}`);

        // Validation checks
        const blacklistResult = await checkBlacklistedRule({
          category: ruleData.category,
          condition: ruleData.condition,
          effect: ruleData.effect,
        }, blacklistedPatterns);

        if (blacklistResult.isBlacklisted) {
          console.log(`🚫 Rule blacklisted: ${blacklistResult.reason}`);
          validationResults.blacklisted++;
          return null;
        }

        const duplicateResult = await findExactDuplicateRule({
          category: ruleData.category,
          condition: ruleData.condition,
          effect: ruleData.effect,
        }, existingRules);

        if (duplicateResult.isDuplicate) {
          console.log(`👯 Duplicate rule found: ${duplicateResult.reason}`);
          validationResults.duplicates++;
          // Store the existing rule reference for framework linking
          ruleIdMapping.set(ruleData.rule_id, duplicateResult.matchedRule._id);
          return null;
        }

        // Create and save new rule
        const rule = new AstrologyRule({
          ruleId: ruleData.rule_id,
          category: ruleData.category,
          subCategory: ruleData.sub_category,
          housesInvolved: ruleData.houses_involved || [],
          planetsInvolved: ruleData.planets_involved || [],
          lagnasInvolved: ruleData.lagnas_involved || [],
          conditionDescription: ruleData.condition,
          effectDescription: ruleData.effect,
          relatedQuestions: ruleData.related_questions || [],
          tags: ruleData.tags || [],
          sourceRef: source._id,
          createdAt: new Date(),
          updatedAt: new Date(),
        });

        const savedRule = await rule.save();
        existingRules.push(savedRule.toObject());
        validationResults.saved++;
        
        // Store mappings for framework processing
        processedRules.set(ruleData.rule_id, savedRule);
        ruleIdMapping.set(ruleData.rule_id, savedRule._id);
        
        console.log(`💾 Rule saved with ID: ${savedRule._id}`);
        return savedRule;
      } catch (error) {
        console.error(`❗ Error processing rule: ${error.message}`);
        validationResults.errors++;
        return null;
      }
    });

    const savedRulesArray = await Promise.all(rulePromises);
    const validRules = savedRulesArray.filter(rule => rule !== null);

    // Process frameworks with rule assignments
    let frameworkPromises = [];
    if (llmResponse.analysis_framework) {
      console.log(`🧠 Processing analysis framework with rule assignments`);

      try {
        const frameworkData = llmResponse.analysis_framework;

        // Process analysis steps and assign rule references
        const processedSteps = (frameworkData.analysis_steps || []).map(step => {
          const stepData = {
            stepNumber: step.step_number,
            stepTitle: step.step_title,
            description: step.description,
            chartsToExamine: step.charts_to_examine || ['D-1'],
            housesToExamine: step.houses_to_examine || [],
            planetsToExamine: step.planets_to_examine || [],
            yogasToCheck: step.yogas_to_check || [],
            aspectsToConsider: step.aspects_to_consider || [],
            dashaAnalysisPoints: step.dasha_analysis_points || [],
            transitAnalysisPoints: step.transit_analysis_points || [],
            ashtakvargaConsiderations: step.ashtakvarga_considerations || [],
            compatibilityChecks: step.compatibility_checks || [],
            additionalTechniquesToApply: step.additional_techniques_to_apply || [],
            keyIndicatorsToNote: step.key_indicators_to_note || [],
            potentialInterpretations: step.potential_interpretations || [],
            rulesToApplyRef: [] // Will be populated with ObjectIds
          };

          // Assign rules to this step based on extracted rule_ids
          if (step.assigned_rule_ids && Array.isArray(step.assigned_rule_ids)) {
            console.log(`🔗 Assigning ${step.assigned_rule_ids.length} rules to step ${step.step_number}`);
            
            step.assigned_rule_ids.forEach(ruleId => {
              if (ruleIdMapping.has(ruleId)) {
                const mongoId = ruleIdMapping.get(ruleId);
                stepData.rulesToApplyRef.push(mongoId);
                console.log(`   ✅ Assigned rule ${ruleId} (${mongoId}) to step ${step.step_number}`);
              } else {
                console.log(`   ⚠️ Rule ${ruleId} not found in saved rules (may have been filtered out)`);
              }
            });
          }

          return stepData;
        });

        const framework = new AnalysisFramework({
          title: frameworkData.title,
          category: frameworkData.category,
          description: frameworkData.description,
          mainQuestionAddressed: frameworkData.main_question_addressed,
          keyAstrologicalFactorsSummary: frameworkData.key_astrological_factors_summary || [],
          analysisSteps: processedSteps,
          complexityLevel: frameworkData.complexity_level || 'Intermediate',
          tags: frameworkData.tags || [],
          sourceRef: source._id,
          createdAt: new Date(),
          updatedAt: new Date(),
        });

        frameworkPromises.push(framework.save());
        console.log(`🧩 Analysis framework prepared for saving with rule assignments`);
      } catch (error) {
        console.error(`❗ Error creating analysis framework: ${error.message}`);
      }
    }

    const savedFrameworks = await Promise.all(frameworkPromises);

    // Post-process framework optimization if needed
    if (savedFrameworks.length > 0) {
      try {
        const { optimizeFrameworkStructure } = require('./frameworkOptimizer');
        
        for (const framework of savedFrameworks) {
          console.log(`🔧 Post-processing framework optimization for ${framework._id}`);
          
          // Analyze if framework needs optimization
          const stepsCount = framework.analysisSteps.length;
          const avgRulesPerStep = framework.analysisSteps.reduce((sum, step) => 
            sum + (step.rulesToApplyRef ? step.rulesToApplyRef.length : 0), 0) / stepsCount;
          
          // Only optimize if framework has structural issues
          if (stepsCount > 6 || avgRulesPerStep < 1.5) {
            console.log(`🎯 Framework needs optimization: ${stepsCount} steps, ${avgRulesPerStep.toFixed(2)} avg rules/step`);
            await optimizeFrameworkStructure(framework._id);
          } else {
            console.log(`✅ Framework structure is already good: ${stepsCount} steps, ${avgRulesPerStep.toFixed(2)} avg rules/step`);
          }
        }
      } catch (optimizationError) {
        console.error(`⚠️ Framework optimization failed: ${optimizationError.message}`);
        // Don't fail the entire process if optimization fails
      }
    }

    // Store in vector database
    if (validRules.length > 0) {
      try {
        await vectorService.storeRulesBatch(validRules);
        console.log(`✅ Stored ${validRules.length} rules in vector database`);
      } catch (error) {
        console.error(`⚠️ Failed to store rules in vector database: ${error.message}`);
      }
    }

    // Update raw input status
    rawInput.processedStatus = 'processed';
    rawInput.extractedRules = validRules.map(rule => rule._id);
    rawInput.extractedFrameworks = savedFrameworks.map(framework => framework._id);
    rawInput.processedAt = new Date();
    rawInput.processingNotes = `Successfully processed. Rules: ${validationResults.saved}/${validationResults.total} saved, ${validationResults.blacklisted} blacklisted, ${validationResults.duplicates} duplicates, ${validationResults.errors} errors. Frameworks: ${savedFrameworks.length} with ${ruleIdMapping.size} rule assignments.`;
    await rawInput.save();

    console.log(`✅ Processing complete for RawInput ${rawInputId}`);
    console.log(`📊 Summary:`, validationResults);
    console.log(`🔗 Rule assignments:`, ruleIdMapping.size);

    return {
      status: 'success',
      sourceId: source._id,
      validationResults,
      ruleCount: validRules.length,
      frameworkCount: savedFrameworks.length,
      ruleAssignments: ruleIdMapping.size,
    };
  } catch (error) {
    console.error(`❌ Error processing RawInput ${rawInputId}: ${error.message}`);

    if (source) {
      source.extractionNotes = `Failed: ${error.message}`;
      await source.save();
      console.log(`⚠️ Source document updated with failure note`);
    }

    await RawInputData.findByIdAndUpdate(rawInputId, {
      processedStatus: 'failed',
      processingNotes: `Error: ${error.message}`,
      processedAt: new Date(),
    });

    console.log(`❗ RawInput ${rawInputId} marked as failed`);

    throw error;
  }
};

/**
 * Enhanced rule assignment function for existing frameworks
 * @param {string} frameworkId - The framework ID to update
 * @param {Object} assignmentRules - Rules to assign to specific steps
 * @returns {Promise<Object>} - Update result
 */
const assignRulesToFramework = async (frameworkId, assignmentRules) => {
  try {
    console.log(`🔗 Assigning rules to framework ${frameworkId}`);
    
    const framework = await AnalysisFramework.findById(frameworkId);
    if (!framework) {
      throw new Error(`Framework ${frameworkId} not found`);
    }

    // Update each step's rule assignments
    for (const [stepNumber, ruleIds] of Object.entries(assignmentRules)) {
      const stepIndex = parseInt(stepNumber) - 1;
      if (stepIndex >= 0 && stepIndex < framework.analysisSteps.length) {
        // Validate rule IDs exist
        const validRuleIds = await AstrologyRule.find({ 
          _id: { $in: ruleIds } 
        }).distinct('_id');
        
        framework.analysisSteps[stepIndex].rulesToApplyRef = validRuleIds;
        console.log(`   ✅ Assigned ${validRuleIds.length} rules to step ${stepNumber}`);
      }
    }

    await framework.save();
    console.log(`✅ Framework ${frameworkId} updated with rule assignments`);

    return {
      status: 'success',
      frameworkId: framework._id,
      updatedSteps: Object.keys(assignmentRules).length
    };
  } catch (error) {
    console.error(`❗ Error assigning rules to framework: ${error.message}`);
    throw error;
  }
};

/**
 * Validate a rule against blacklist patterns and duplicates
 * @param {Object} ruleData - The rule data to validate
 * @returns {Promise<Object>} - Validation result
 */
const validateRule = async (ruleData) => {
  try {
    // Get all blacklisted rule patterns
    const blacklistedPatterns = await RuleBlacklist.find({}).lean();
    
    // Check for blacklisted patterns
    const blacklistResult = await checkBlacklistedRule(
      {
        category: ruleData.category,
        condition: ruleData.conditionDescription || ruleData.condition,
        effect: ruleData.effectDescription || ruleData.effect
      },
      blacklistedPatterns
    );

    if (blacklistResult.isBlacklisted) {
      return {
        isValid: false,
        reason: `Blacklisted: ${blacklistResult.reason}`,
        suggestion: blacklistResult.suggestion
      };
    }

    // Get existing rules for duplicate checking
    const existingRules = await AstrologyRule.find({ 
      category: ruleData.category 
    }).lean();
    
    // Check for duplicates
    const duplicateResult = await findExactDuplicateRule(
      {
        category: ruleData.category,
        condition: ruleData.conditionDescription || ruleData.condition,
        effect: ruleData.effectDescription || ruleData.effect
      },
      existingRules
    );

    if (duplicateResult.isDuplicate) {
      return {
        isValid: false,
        reason: `Duplicate: ${duplicateResult.reason}`,
        duplicateRuleId: duplicateResult.matchedRule?._id || duplicateResult.matchedRule?.ruleId,
        similarityScore: duplicateResult.similarityScore
      };
    }

    return { isValid: true };
  } catch (error) {
    console.error(`Error validating rule: ${error.message}`);
    throw error;
  }
};

module.exports = {
  processRawInput,
  validateRule,
  assignRulesToFramework
};