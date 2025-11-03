// frameworkOptimizer.js
// Service for optimizing framework structures and rule assignments

const { AnalysisFramework, AstrologyRule } = require('../models');
const { getGeminiApi } = require('./llmService');

/**
 * Optimize a framework by consolidating steps and improving rule assignments
 * @param {string} frameworkId - The framework ID to optimize
 * @returns {Promise<Object>} - Optimization result
 */
const optimizeFrameworkStructure = async (frameworkId) => {
  try {
    console.log(`🔧 Optimizing framework structure for ${frameworkId}`);

    const framework = await AnalysisFramework.findById(frameworkId)
      .populate('analysisSteps.rulesToApplyRef');
    
    if (!framework) {
      throw new Error(`Framework ${frameworkId} not found`);
    }

    // Analyze current structure
    const currentStructure = analyzeFrameworkStructure(framework);
    console.log(`📊 Current structure analysis:`, currentStructure);

    // If framework is already well-structured, return
    if (currentStructure.isOptimal) {
      console.log(`✅ Framework already optimally structured`);
      return {
        status: 'already_optimal',
        frameworkId: framework._id,
        message: 'Framework structure is already optimal'
      };
    }

    // Get optimization suggestions from LLM
    const optimizationPrompt = createOptimizationPrompt(framework, currentStructure);
    const callGeminiApi = getGeminiApi();
    
    console.log("🧠 Requesting LLM framework restructuring");
    const optimizationResult = await callGeminiApi(optimizationPrompt, {
      // temperature: 0.1,
      // maxOutputTokens: 4000
    });

    // Apply the optimizations
    if (optimizationResult.optimized_framework) {
      const optimized = optimizationResult.optimized_framework;
      
      // Update framework with optimized structure
      framework.title = optimized.title || framework.title;
      framework.description = optimized.description || framework.description;
      
      // Restructure steps
      if (optimized.analysis_steps && Array.isArray(optimized.analysis_steps)) {
        console.log(`🔄 Restructuring from ${framework.analysisSteps.length} to ${optimized.analysis_steps.length} steps`);
        
        // Create new optimized steps
        const newSteps = await Promise.all(optimized.analysis_steps.map(async (stepData, index) => {
          // Validate and get rule ObjectIds
          const ruleObjectIds = [];
          if (stepData.assigned_rule_ids && Array.isArray(stepData.assigned_rule_ids)) {
            const rules = await AstrologyRule.find({
              $or: [
                { ruleId: { $in: stepData.assigned_rule_ids } },
                { _id: { $in: stepData.assigned_rule_ids } }
              ]
            }).select('_id');
            
            ruleObjectIds.push(...rules.map(rule => rule._id));
          }

          return {
            stepNumber: stepData.step_number || index + 1,
            stepTitle: stepData.step_title,
            description: stepData.description,
            chartsToExamine: stepData.charts_to_examine || ['D-1'],
            housesToExamine: stepData.houses_to_examine || [],
            planetsToExamine: stepData.planets_to_examine || [],
            yogasToCheck: stepData.yogas_to_check || [],
            aspectsToConsider: stepData.aspects_to_consider || [],
            dashaAnalysisPoints: stepData.dasha_analysis_points || [],
            transitAnalysisPoints: stepData.transit_analysis_points || [],
            ashtakvargaConsiderations: stepData.ashtakvarga_considerations || [],
            compatibilityChecks: stepData.compatibility_checks || [],
            additionalTechniquesToApply: stepData.additional_techniques_to_apply || [],
            keyIndicatorsToNote: stepData.key_indicators_to_note || [],
            potentialInterpretations: stepData.potential_interpretations || [],
            rulesToApplyRef: ruleObjectIds
          };
        }));

        framework.analysisSteps = newSteps;
        await framework.save();

        console.log(`✅ Framework optimized successfully`);
        
        return {
          status: 'optimized',
          frameworkId: framework._id,
          optimizations: {
            originalSteps: currentStructure.totalSteps,
            optimizedSteps: newSteps.length,
            ruleAssignments: newSteps.reduce((sum, step) => sum + step.rulesToApplyRef.length, 0),
            improvements: optimizationResult.improvements || []
          }
        };
      }
    }

    return {
      status: 'no_optimization_needed',
      frameworkId: framework._id,
      message: 'No significant optimizations identified'
    };

  } catch (error) {
    console.error(`❌ Error optimizing framework: ${error.message}`);
    throw error;
  }
};

/**
 * Analyze framework structure to identify optimization opportunities
 * @param {Object} framework - The framework object
 * @returns {Object} - Structure analysis
 */
const analyzeFrameworkStructure = (framework) => {
  const analysis = {
    totalSteps: framework.analysisSteps.length,
    stepsWithSingleRule: 0,
    stepsWithNoRules: 0,
    stepsWithManyRules: 0,
    totalRuleAssignments: 0,
    averageRulesPerStep: 0,
    isOptimal: false,
    issues: [],
    recommendations: []
  };

  framework.analysisSteps.forEach((step, index) => {
    const ruleCount = step.rulesToApplyRef ? step.rulesToApplyRef.length : 0;
    analysis.totalRuleAssignments += ruleCount;

    if (ruleCount === 0) {
      analysis.stepsWithNoRules++;
      analysis.issues.push(`Step ${step.stepNumber} has no rules assigned`);
    } else if (ruleCount === 1) {
      analysis.stepsWithSingleRule++;
      analysis.issues.push(`Step ${step.stepNumber} has only 1 rule (consider consolidating)`);
    } else if (ruleCount > 8) {
      analysis.stepsWithManyRules++;
      analysis.issues.push(`Step ${step.stepNumber} has too many rules (${ruleCount})`);
    }
  });

  analysis.averageRulesPerStep = analysis.totalRuleAssignments / analysis.totalSteps;

  // Determine if framework is optimal
  analysis.isOptimal = (
    analysis.totalSteps >= 3 && analysis.totalSteps <= 6 &&
    analysis.stepsWithSingleRule <= 1 &&
    analysis.stepsWithNoRules === 0 &&
    analysis.averageRulesPerStep >= 2 &&
    analysis.averageRulesPerStep <= 6
  );

  // Generate recommendations
  if (analysis.stepsWithSingleRule > 2) {
    analysis.recommendations.push('Consider consolidating steps that have only one rule');
  }
  
  if (analysis.totalSteps > 6) {
    analysis.recommendations.push('Consider reducing number of steps by grouping related analysis phases');
  }
  
  if (analysis.averageRulesPerStep < 2) {
    analysis.recommendations.push('Consider assigning more rules per step or consolidating steps');
  }

  return analysis;
};

/**
 * Create optimization prompt for LLM
 * @param {Object} framework - The framework object
 * @param {Object} structureAnalysis - Structure analysis results
 * @returns {string} - Optimization prompt
 */
const createOptimizationPrompt = (framework, structureAnalysis) => {
  return `
You are an expert astrological framework optimizer. The following framework has structural issues that need optimization.

CURRENT FRAMEWORK:
Title: ${framework.title}
Category: ${framework.category}
Total Steps: ${structureAnalysis.totalSteps}
Average Rules per Step: ${structureAnalysis.averageRulesPerStep.toFixed(2)}

STRUCTURAL ISSUES IDENTIFIED:
${structureAnalysis.issues.join('\n')}

CURRENT STEPS AND RULES:
${framework.analysisSteps.map((step, index) => `
Step ${step.stepNumber}: ${step.stepTitle}
Description: ${step.description}
Rules Assigned: ${step.rulesToApplyRef.length}
Rule IDs: ${step.rulesToApplyRef.map(rule => rule.ruleId || rule._id).join(', ')}
`).join('\n')}

OPTIMIZATION REQUIREMENTS:
1. Consolidate steps into 3-5 logical analytical phases
2. Ensure each step has 2-6 rules assigned
3. Group related astrological concepts together
4. Maintain logical analysis flow
5. Preserve all existing rule assignments in optimized structure
6. Create comprehensive step titles and descriptions

OPTIMIZATION STRATEGY:
- Group steps that analyze similar astrological factors
- Combine steps with single rules into broader analytical phases
- Create logical progression from basic to advanced analysis
- Ensure each optimized step serves a distinct analytical purpose

Return the optimized framework structure:
{
  "optimized_framework": {
    "title": "improved title if needed",
    "description": "enhanced description",
    "analysis_steps": [
      {
        "step_number": 1,
        "step_title": "Comprehensive Phase Title",
        "description": "Detailed description covering multiple analytical aspects",
        "charts_to_examine": ["D-1", "D-9"],
        "houses_to_examine": ["relevant houses"],
        "planets_to_examine": ["relevant planets"],
        "yogas_to_check": ["relevant yogas"],
        "aspects_to_consider": ["relevant aspects"],
        "dasha_analysis_points": ["relevant points"],
        "transit_analysis_points": ["relevant points"],
        "ashtakvarga_considerations": ["relevant considerations"],
        "compatibility_checks": ["relevant checks"],
        "additional_techniques_to_apply": ["relevant techniques"],
        "key_indicators_to_note": ["relevant indicators"],
        "potential_interpretations": ["relevant interpretations"],
        "assigned_rule_ids": ["rule1", "rule2", "rule3", "rule4"]
      }
    ]
  },
  "optimization_summary": "summary of changes made",
  "improvements": ["specific improvement 1", "specific improvement 2"],
  "consolidation_rationale": "explanation of how steps were consolidated"
}`;
};

/**
 * Batch optimize multiple frameworks
 * @param {Array} frameworkIds - Array of framework IDs to optimize
 * @returns {Promise<Object>} - Batch optimization result
 */
const batchOptimizeFrameworks = async (frameworkIds) => {
  console.log(`🔧 Starting batch optimization for ${frameworkIds.length} frameworks`);
  
  const results = {
    total: frameworkIds.length,
    optimized: 0,
    alreadyOptimal: 0,
    failed: 0,
    details: []
  };

  for (const frameworkId of frameworkIds) {
    try {
      const result = await optimizeFrameworkStructure(frameworkId);
      
      if (result.status === 'optimized') {
        results.optimized++;
      } else if (result.status === 'already_optimal') {
        results.alreadyOptimal++;
      }
      
      results.details.push({
        frameworkId,
        status: result.status,
        optimizations: result.optimizations
      });
      
    } catch (error) {
      console.error(`❌ Failed to optimize framework ${frameworkId}: ${error.message}`);
      results.failed++;
      results.details.push({
        frameworkId,
        status: 'failed',
        error: error.message
      });
    }
  }

  console.log(`✅ Batch optimization completed:`, results);
  return results;
};

module.exports = {
  optimizeFrameworkStructure,
  analyzeFrameworkStructure,
  batchOptimizeFrameworks
};