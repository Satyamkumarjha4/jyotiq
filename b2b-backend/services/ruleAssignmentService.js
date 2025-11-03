// ruleAssignmentService.js
// Service for managing rule assignments to framework steps and optimization

const { AstrologyRule, AnalysisFramework } = require('../models');
const { getGeminiApi } = require('./llmService');
const { RULE_ASSIGNMENT_PROMPT, FRAMEWORK_ENHANCEMENT_PROMPT } = require('../llmServices/promptTemplates.mjs');

/**
 * Automatically assign rules to framework steps based on relevance
 * @param {string} frameworkId - The framework ID
 * @param {Object} options - Assignment options
 * @returns {Promise<Object>} - Assignment result
 */
const autoAssignRulesToFramework = async (frameworkId, options = {}) => {
  try {
    console.log(`🤖 Auto-assigning rules to framework ${frameworkId}`);

    // Get the framework
    const framework = await AnalysisFramework.findById(frameworkId);
    if (!framework) {
      throw new Error(`Framework ${frameworkId} not found`);
    }

    // Get relevant rules based on framework category and factors
    const categoryFilter = options.categoryFilter || framework.category;
    const availableRules = await AstrologyRule.find({
      $or: [
        { category: categoryFilter },
        { tags: { $in: framework.tags } },
        { 
          $and: [
            { housesInvolved: { $in: framework.keyAstrologicalFactorsSummary } },
            { planetsInvolved: { $in: framework.keyAstrologicalFactorsSummary } }
          ]
        }
      ]
    }).lean();

    console.log(`📚 Found ${availableRules.length} potentially relevant rules`);

    if (availableRules.length === 0) {
      console.warn("⚠️ No relevant rules found for assignment");
      return { 
        status: 'completed', 
        frameworkId, 
        assignedRules: 0,
        message: 'No relevant rules found for assignment'
      };
    }

    // Use LLM to intelligently assign rules
    const callGeminiApi = getGeminiApi();
    
    const assignmentPrompt = RULE_ASSIGNMENT_PROMPT
      .replace('{framework_title}', framework.title)
      .replace('{framework_category}', framework.category)
      .replace('{main_question}', framework.mainQuestionAddressed)
      .replace('{analysis_steps}', formatStepsForPrompt(framework.analysisSteps))
      .replace('{available_rules}', formatRulesForPrompt(availableRules));

    console.log("🧠 Requesting LLM rule assignment analysis");
    const assignmentResult = await callGeminiApi(assignmentPrompt, {
      temperature: 0.1,
      maxOutputTokens: 3000
    });

    // Apply the assignments
    let totalAssignments = 0;
    if (assignmentResult.step_assignments) {
      for (const [stepNumber, assignmentData] of Object.entries(assignmentResult.step_assignments)) {
        const stepIndex = parseInt(stepNumber) - 1;
        
        if (stepIndex >= 0 && stepIndex < framework.analysisSteps.length) {
          const ruleIds = assignmentData.assigned_rule_ids || [];
          
          // Validate rule IDs exist
          const validRuleIds = availableRules
            .filter(rule => ruleIds.includes(rule.ruleId || rule._id.toString()))
            .map(rule => rule._id);

          framework.analysisSteps[stepIndex].rulesToApplyRef = validRuleIds;
          totalAssignments += validRuleIds.length;
          
          console.log(`✅ Step ${stepNumber}: Assigned ${validRuleIds.length} rules`);
          if (assignmentData.reasoning) {
            console.log(`   📝 Reasoning: ${assignmentData.reasoning}`);
          }
        }
      }

      // Save updated framework
      await framework.save();
      console.log(`💾 Framework saved with ${totalAssignments} rule assignments`);
    }

    return {
      status: 'success',
      frameworkId: framework._id,
      assignedRules: totalAssignments,
      assignmentSummary: assignmentResult.assignment_summary,
      orphanedRules: assignmentResult.orphaned_rules || [],
      qualityScore: assignmentResult.quality_score || 0.8
    };

  } catch (error) {
    console.error(`❌ Error auto-assigning rules: ${error.message}`);
    throw error;
  }
};

/**
 * Manually assign specific rules to framework steps
 * @param {string} frameworkId - The framework ID
 * @param {Object} stepRuleAssignments - Object mapping step numbers to rule ID arrays
 * @returns {Promise<Object>} - Assignment result
 */
const manuallyAssignRulesToFramework = async (frameworkId, stepRuleAssignments) => {
  try {
    console.log(`👤 Manually assigning rules to framework ${frameworkId}`);

    const framework = await AnalysisFramework.findById(frameworkId);
    if (!framework) {
      throw new Error(`Framework ${frameworkId} not found`);
    }

    let totalAssignments = 0;
    
    for (const [stepNumber, ruleIds] of Object.entries(stepRuleAssignments)) {
      const stepIndex = parseInt(stepNumber) - 1;
      
      if (stepIndex >= 0 && stepIndex < framework.analysisSteps.length) {
        // Validate that the rule IDs exist
        const validRules = await AstrologyRule.find({ 
          _id: { $in: ruleIds } 
        }).select('_id');
        
        const validRuleIds = validRules.map(rule => rule._id);
        framework.analysisSteps[stepIndex].rulesToApplyRef = validRuleIds;
        totalAssignments += validRuleIds.length;
        
        console.log(`✅ Step ${stepNumber}: Manually assigned ${validRuleIds.length} rules`);
      }
    }

    await framework.save();
    console.log(`💾 Framework saved with ${totalAssignments} manual rule assignments`);

    return {
      status: 'success',
      frameworkId: framework._id,
      assignedRules: totalAssignments,
      assignmentType: 'manual'
    };

  } catch (error) {
    console.error(`❌ Error manually assigning rules: ${error.message}`);
    throw error;
  }
};

/**
 * Optimize existing rule assignments in a framework
 * @param {string} frameworkId - The framework ID
 * @returns {Promise<Object>} - Optimization result
 */
const optimizeFrameworkRuleAssignments = async (frameworkId) => {
  try {
    console.log(`🔧 Optimizing rule assignments for framework ${frameworkId}`);

    const framework = await AnalysisFramework.findById(frameworkId)
      .populate('analysisSteps.rulesToApplyRef');
    
    if (!framework) {
      throw new Error(`Framework ${frameworkId} not found`);
    }

    // Get additional rules that might be relevant
    const currentRuleIds = framework.analysisSteps
      .flatMap(step => step.rulesToApplyRef.map(rule => rule._id));
    
    const additionalRules = await AstrologyRule.find({
      _id: { $nin: currentRuleIds },
      $or: [
        { category: framework.category },
        { tags: { $in: framework.tags } }
      ]
    }).lean();

    console.log(`🔍 Found ${additionalRules.length} additional rules for optimization`);

    // Use LLM to enhance the framework
    const callGeminiApi = getGeminiApi();
    
    const enhancementPrompt = FRAMEWORK_ENHANCEMENT_PROMPT
      .replace('{framework_data}', JSON.stringify(framework, null, 2))
      .replace('{available_rules}', formatRulesForPrompt(additionalRules));

    console.log("🧠 Requesting LLM framework enhancement");
    const enhancementResult = await callGeminiApi(enhancementPrompt, {
    //   temperature: 0.1,
    //   maxOutputTokens: 4000
    });

    // Apply enhancements if provided
    if (enhancementResult.enhanced_framework) {
      const enhanced = enhancementResult.enhanced_framework;
      
      // Update framework properties if enhanced
      if (enhanced.title && enhanced.title !== framework.title) {
        framework.title = enhanced.title;
      }
      
      if (enhanced.description && enhanced.description !== framework.description) {
        framework.description = enhanced.description;
      }

      // Update steps with enhancements
      let optimizationCount = 0;
      enhanced.analysis_steps.forEach((enhancedStep, index) => {
        if (index < framework.analysisSteps.length) {
          const currentStep = framework.analysisSteps[index];
          
          // Update step properties if enhanced
          if (enhancedStep.step_title && enhancedStep.step_title !== currentStep.stepTitle) {
            currentStep.stepTitle = enhancedStep.step_title;
            optimizationCount++;
          }
          
          if (enhancedStep.description && enhancedStep.description !== currentStep.description) {
            currentStep.description = enhancedStep.description;
            optimizationCount++;
          }

          // Update rule assignments if provided
          if (enhancedStep.assigned_rule_ids) {
            const validRuleIds = additionalRules
              .filter(rule => enhancedStep.assigned_rule_ids.includes(rule.ruleId || rule._id.toString()))
              .map(rule => rule._id);
            
            if (validRuleIds.length > 0) {
              currentStep.rulesToApplyRef = [
                ...currentStep.rulesToApplyRef,
                ...validRuleIds
              ];
              optimizationCount++;
            }
          }
        }
      });

      await framework.save();
      console.log(`✅ Framework optimized with ${optimizationCount} improvements`);

      return {
        status: 'success',
        frameworkId: framework._id,
        optimizationCount,
        enhancementSummary: enhancementResult.enhancement_summary,
        qualityImprovements: enhancementResult.quality_improvements || []
      };
    }

    return {
      status: 'completed',
      frameworkId: framework._id,
      optimizationCount: 0,
      message: 'No significant optimizations identified'
    };

  } catch (error) {
    console.error(`❌ Error optimizing framework: ${error.message}`);
    throw error;
  }
};

/**
 * Validate rule assignments in a framework
 * @param {string} frameworkId - The framework ID
 * @returns {Promise<Object>} - Validation result
 */
const validateFrameworkRuleAssignments = async (frameworkId) => {
  try {
    console.log(`✅ Validating rule assignments for framework ${frameworkId}`);

    const framework = await AnalysisFramework.findById(frameworkId)
      .populate('analysisSteps.rulesToApplyRef');
    
    if (!framework) {
      throw new Error(`Framework ${frameworkId} not found`);
    }

    const validationResults = {
      totalSteps: framework.analysisSteps.length,
      stepsWithRules: 0,
      stepsWithoutRules: 0,
      totalRuleAssignments: 0,
      duplicateAssignments: 0,
      orphanedRules: 0,
      issues: [],
      recommendations: []
    };

    const allAssignedRuleIds = new Set();
    const stepRuleDistribution = [];

    // Analyze each step
    framework.analysisSteps.forEach((step, index) => {
      const stepRules = step.rulesToApplyRef || [];
      stepRuleDistribution.push({
        stepNumber: step.stepNumber,
        stepTitle: step.stepTitle,
        ruleCount: stepRules.length,
        ruleIds: stepRules.map(rule => rule._id || rule)
      });

      if (stepRules.length > 0) {
        validationResults.stepsWithRules++;
        validationResults.totalRuleAssignments += stepRules.length;

        // Check for duplicates within the step
        const stepRuleIds = stepRules.map(rule => rule._id?.toString() || rule.toString());
        const uniqueStepRuleIds = [...new Set(stepRuleIds)];
        if (stepRuleIds.length !== uniqueStepRuleIds.length) {
          validationResults.duplicateAssignments++;
          validationResults.issues.push(`Step ${step.stepNumber} has duplicate rule assignments`);
        }

        // Track all assigned rules
        stepRuleIds.forEach(ruleId => allAssignedRuleIds.add(ruleId));
      } else {
        validationResults.stepsWithoutRules++;
        validationResults.issues.push(`Step ${step.stepNumber} has no assigned rules`);
      }

      // Check for appropriate rule count
      if (stepRules.length > 8) {
        validationResults.issues.push(`Step ${step.stepNumber} has too many rules (${stepRules.length}), consider reducing for clarity`);
      }
    });

    // Generate recommendations
    if (validationResults.stepsWithoutRules > 0) {
      validationResults.recommendations.push(`Consider assigning rules to ${validationResults.stepsWithoutRules} steps without rules`);
    }

    if (validationResults.duplicateAssignments > 0) {
      validationResults.recommendations.push('Remove duplicate rule assignments to avoid confusion');
    }

    if (validationResults.totalRuleAssignments === 0) {
      validationResults.recommendations.push('Framework has no rule assignments - consider using autoAssignRulesToFramework()');
    }

    // Calculate quality score
    const qualityScore = calculateAssignmentQualityScore(validationResults, framework);

    console.log(`📊 Validation completed:`, {
      stepsWithRules: validationResults.stepsWithRules,
      totalAssignments: validationResults.totalRuleAssignments,
      issues: validationResults.issues.length,
      qualityScore
    });

    return {
      ...validationResults,
      qualityScore,
      stepRuleDistribution,
      isValid: validationResults.issues.length === 0
    };

  } catch (error) {
    console.error(`❌ Error validating framework: ${error.message}`);
    throw error;
  }
};

/**
 * Get comprehensive rule assignment analytics for a framework
 * @param {string} frameworkId - The framework ID
 * @returns {Promise<Object>} - Analytics result
 */
const getFrameworkRuleAnalytics = async (frameworkId) => {
  try {
    console.log(`📊 Getting rule analytics for framework ${frameworkId}`);

    const framework = await AnalysisFramework.findById(frameworkId)
      .populate({
        path: 'analysisSteps.rulesToApplyRef',
        select: 'ruleId category subCategory housesInvolved planetsInvolved tags'
      });
    
    if (!framework) {
      throw new Error(`Framework ${frameworkId} not found`);
    }

    const analytics = {
      framework: {
        id: framework._id,
        title: framework.title,
        category: framework.category,
        complexityLevel: framework.complexityLevel,
        totalSteps: framework.analysisSteps.length
      },
      ruleAssignments: {
        totalUniqueRules: 0,
        totalAssignments: 0,
        averageRulesPerStep: 0,
        ruleDistribution: {},
        categoryDistribution: {},
        houseDistribution: {},
        planetDistribution: {}
      },
      stepAnalysis: [],
      coverage: {
        stepsWithRules: 0,
        stepsWithoutRules: 0,
        coveragePercentage: 0
      },
      recommendations: []
    };

    const allRules = new Set();
    const categoryCount = {};
    const houseCount = {};
    const planetCount = {};

    // Analyze each step
    framework.analysisSteps.forEach((step, index) => {
      const stepRules = step.rulesToApplyRef || [];
      const stepAnalysis = {
        stepNumber: step.stepNumber,
        stepTitle: step.stepTitle,
        ruleCount: stepRules.length,
        rules: stepRules.map(rule => ({
          id: rule._id,
          ruleId: rule.ruleId,
          category: rule.category,
          subCategory: rule.subCategory,
          houses: rule.housesInvolved,
          planets: rule.planetsInvolved
        })),
        coverage: {
          houses: [...new Set(stepRules.flatMap(rule => rule.housesInvolved))],
          planets: [...new Set(stepRules.flatMap(rule => rule.planetsInvolved))],
          categories: [...new Set(stepRules.map(rule => rule.category))]
        }
      };

      analytics.stepAnalysis.push(stepAnalysis);

      // Update coverage stats
      if (stepRules.length > 0) {
        analytics.coverage.stepsWithRules++;
      } else {
        analytics.coverage.stepsWithoutRules++;
      }

      // Count categories, houses, planets
      stepRules.forEach(rule => {
        allRules.add(rule._id.toString());
        analytics.ruleAssignments.totalAssignments++;

        // Category distribution
        categoryCount[rule.category] = (categoryCount[rule.category] || 0) + 1;

        // House distribution
        rule.housesInvolved.forEach(house => {
          houseCount[house] = (houseCount[house] || 0) + 1;
        });

        // Planet distribution
        rule.planetsInvolved.forEach(planet => {
          planetCount[planet] = (planetCount[planet] || 0) + 1;
        });
      });
    });

    // Calculate final analytics
    analytics.ruleAssignments.totalUniqueRules = allRules.size;
    analytics.ruleAssignments.averageRulesPerStep = 
      analytics.ruleAssignments.totalAssignments / framework.analysisSteps.length;
    analytics.ruleAssignments.categoryDistribution = categoryCount;
    analytics.ruleAssignments.houseDistribution = houseCount;
    analytics.ruleAssignments.planetDistribution = planetCount;

    analytics.coverage.coveragePercentage = 
      (analytics.coverage.stepsWithRules / framework.analysisSteps.length) * 100;

    // Generate recommendations
    if (analytics.coverage.coveragePercentage < 80) {
      analytics.recommendations.push('Consider assigning rules to more steps for better coverage');
    }

    if (analytics.ruleAssignments.averageRulesPerStep < 2) {
      analytics.recommendations.push('Steps may benefit from more rule assignments');
    }

    if (analytics.ruleAssignments.averageRulesPerStep > 6) {
      analytics.recommendations.push('Consider reducing rule assignments per step for clarity');
    }

    console.log(`📈 Analytics completed for framework ${frameworkId}`);
    return analytics;

  } catch (error) {
    console.error(`❌ Error getting framework analytics: ${error.message}`);
    throw error;
  }
};

/**
 * Helper function to format steps for LLM prompts
 * @param {Array} steps - Array of analysis steps
 * @returns {string} - Formatted steps string
 */
const formatStepsForPrompt = (steps) => {
  return steps.map(step => `
Step ${step.stepNumber}: ${step.stepTitle}
Description: ${step.description}
Houses to examine: ${step.housesToExamine.join(', ')}
Planets to examine: ${step.planetsToExamine.join(', ')}
Current rules assigned: ${step.rulesToApplyRef?.length || 0}
  `).join('\n');
};

/**
 * Helper function to format rules for LLM prompts
 * @param {Array} rules - Array of astrology rules
 * @returns {string} - Formatted rules string
 */
const formatRulesForPrompt = (rules) => {
  return rules.map(rule => `
Rule ID: ${rule.ruleId || rule._id}
Category: ${rule.category}
Sub-category: ${rule.subCategory || 'N/A'}
Houses involved: ${rule.housesInvolved.join(', ')}
Planets involved: ${rule.planetsInvolved.join(', ')}
Condition: ${rule.conditionDescription}
Effect: ${rule.effectDescription}
Tags: ${rule.tags.join(', ')}
  `).join('\n');
};

/**
 * Calculate quality score for rule assignments
 * @param {Object} validationResults - Validation results
 * @param {Object} framework - Framework object
 * @returns {number} - Quality score (0-1)
 */
const calculateAssignmentQualityScore = (validationResults, framework) => {
  let score = 1.0;

  // Penalty for steps without rules
  if (validationResults.stepsWithoutRules > 0) {
    score -= (validationResults.stepsWithoutRules / validationResults.totalSteps) * 0.4;
  }

  // Penalty for duplicate assignments
  if (validationResults.duplicateAssignments > 0) {
    score -= validationResults.duplicateAssignments * 0.1;
  }

  // Bonus for balanced distribution
  const avgRulesPerStep = validationResults.totalRuleAssignments / validationResults.totalSteps;
  if (avgRulesPerStep >= 2 && avgRulesPerStep <= 6) {
    score += 0.1;
  }

  // Ensure score stays within bounds
  return Math.max(0, Math.min(1, score));
};

module.exports = {
  autoAssignRulesToFramework,
  manuallyAssignRulesToFramework,
  optimizeFrameworkRuleAssignments,
  validateFrameworkRuleAssignments,
  getFrameworkRuleAnalytics,
  formatStepsForPrompt,
  formatRulesForPrompt,
  calculateAssignmentQualityScore
};