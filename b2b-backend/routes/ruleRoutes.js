const express = require('express');
const { 
  createRule, 
  getRules, 
  getRuleById, 
  getRulesByIds, // New import
  updateRule, 
  deleteRule 
} = require('../controllers/ruleController');

const router = express.Router();

// Create a new rule
router.post('/', createRule);

// Get all rules with filtering
router.get('/', getRules);

// Get multiple rules by IDs (POST request with body containing IDs)
router.post('/by-ids', getRulesByIds);

// Get rule usage analysis with framework and agent counts
router.get('/usage-analysis', async (req, res) => {
  try {
    const AnalysisFramework = require('../models/AnalysisFramework');
    const Agent = require('../models/Agent');
    const AstrologyRule = require('../models/AstrologyRule');

    // Get all frameworks with their rule references
    const frameworks = await AnalysisFramework.find({}, '_id title analysisSteps')
      .lean();

    // Get all agents with their framework assignments
    const agents = await Agent.find({ isActive: true }, '_id displayName assignedFrameworks')
      .lean();

    // Get all rules with complete details
    const rules = await AstrologyRule.find({}, '_id conditionDescription effectDescription category tags housesInvolved planetsInvolved subCategory probabilityOrStrength')
      .lean();

    // Calculate rule usage statistics
    const ruleUsageStats = {};
    const ruleFrameworkCount = {};
    const ruleAgentCount = {};

    // Initialize rule usage tracking
    rules.forEach(rule => {
      ruleUsageStats[rule._id] = {
        ruleId: rule._id,
        ruleText: rule.conditionDescription || rule.effectDescription || 'No description available',
        category: rule.category,
        subCategory: rule.subCategory,
        tags: rule.tags || [],
        housesInvolved: rule.housesInvolved || [],
        planetsInvolved: rule.planetsInvolved || [],
        probabilityOrStrength: rule.probabilityOrStrength,
        frameworkCount: 0,
        agentCount: 0,
        frameworks: [],
        agents: []
      };
      ruleFrameworkCount[rule._id] = 0;
      ruleAgentCount[rule._id] = new Set();
    });

    // Process framework-rule mappings
    frameworks.forEach(framework => {
      framework.analysisSteps?.forEach(step => {
        step.rulesToApplyRef?.forEach(ruleId => {
          const ruleIdStr = ruleId.toString();
          if (ruleUsageStats[ruleIdStr]) {
            ruleFrameworkCount[ruleIdStr]++;
            ruleUsageStats[ruleIdStr].frameworkCount++;
            ruleUsageStats[ruleIdStr].frameworks.push(framework._id);
          }
        });
      });
    });

    // Process agent-rule mappings through frameworks
    agents.forEach(agent => {
      agent.assignedFrameworks?.forEach(frameworkId => {
        const framework = frameworks.find(f => f._id.toString() === frameworkId.toString());
        if (framework) {
          framework.analysisSteps?.forEach(step => {
            step.rulesToApplyRef?.forEach(ruleId => {
              const ruleIdStr = ruleId.toString();
              if (ruleUsageStats[ruleIdStr] && !ruleAgentCount[ruleIdStr].has(agent._id.toString())) {
                ruleAgentCount[ruleIdStr].add(agent._id.toString());
                ruleUsageStats[ruleIdStr].agentCount++;
                ruleUsageStats[ruleIdStr].agents.push(agent._id);
              }
            });
          });
        }
      });
    });

    // Convert to array and sort by framework count (most used first)
    const ruleUsageArray = Object.values(ruleUsageStats)
      .sort((a, b) => b.frameworkCount - a.frameworkCount);

    // Calculate summary statistics
    const totalRules = rules.length;
    const mappedRules = ruleUsageArray.filter(rule => rule.frameworkCount > 0).length;
    const unmappedRules = totalRules - mappedRules;
    const multiFrameworkRules = ruleUsageArray.filter(rule => rule.frameworkCount > 1).length;
    const averageFrameworksPerRule = mappedRules > 0 ? 
      ruleUsageArray.reduce((sum, rule) => sum + rule.frameworkCount, 0) / mappedRules : 0;

    res.json({
      success: true,
      rules: ruleUsageArray,
      stats: {
        totalRules,
        mappedRules,
        unmappedRules,
        multiFrameworkRules,
        averageFrameworksPerRule: Math.round(averageFrameworksPerRule * 100) / 100
      }
    });

  } catch (error) {
    console.error('Error fetching rule usage analysis:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Bulk fetch rules by IDs (GET /api/rules/bulk?ids=...)
router.get('/bulk', async (req, res) => {
  try {
    let { ids } = req.query;
    if (!ids) {
      return res.status(400).json({ error: 'No IDs provided' });
    }
    // Accept comma-separated string or array
    if (typeof ids === 'string') {
      ids = ids.split(',').map(id => id.trim());
    }
    const rules = await require('../models/AstrologyRule').find({ _id: { $in: ids } });
    res.json(rules);
  } catch (error) {
    console.error('Error fetching rules in bulk:', error);
    res.status(500).json({ error: 'Failed to fetch rule' });
  }
});

// Get a specific rule by ID
router.get('/:id', getRuleById);

// Update a rule
router.put('/:id', updateRule);

// Delete a rule
router.delete('/:id', deleteRule);

module.exports = router;