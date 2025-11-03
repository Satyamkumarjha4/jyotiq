const { AstrologyRule, AnalysisFramework, AstrologySource } = require('../models');
const { buildPaginationOptions } = require('../services/utilityService');

/**
 * Search across rules and frameworks with a text query.
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 */
const search = async (req, res) => {
  try {
    const { query, type } = req.query;
    const { page, limit, skip } = buildPaginationOptions(req.query);
    
    if (!query) {
      return res.status(400).json({ error: 'Search query is required' });
    }
    
    const results = {};
    
    // Search rules if type is not specified or type is 'rules'
    if (!type || type === 'rules') {
      const rulesQuery = {
        $or: [
          { category: { $regex: query, $options: 'i' } },
          { subCategory: { $regex: query, $options: 'i' } },
          { condition: { $regex: query, $options: 'i' } },
          { effect: { $regex: query, $options: 'i' } },
          { relatedQuestions: { $regex: query, $options: 'i' } },
          { tags: { $regex: query, $options: 'i' } }
        ]
      };
      
      const rulesTotal = await AstrologyRule.countDocuments(rulesQuery);
      const rules = await AstrologyRule.find(rulesQuery)
        .skip(skip)
        .limit(limit)
        .sort({ category: 1, subCategory: 1 });
      
      results.rules = {
        total: rulesTotal,
        items: rules,
        page,
        totalPages: Math.ceil(rulesTotal / limit)
      };
    }
    
    // Search frameworks if type is not specified or type is 'frameworks'
    if (!type || type === 'frameworks') {
      const frameworksQuery = {
        $or: [
          { title: { $regex: query, $options: 'i' } },
          { category: { $regex: query, $options: 'i' } },
          { mainQuestion: { $regex: query, $options: 'i' } },
          { clientProfile: { $regex: query, $options: 'i' } },
          { 'analysisSteps.description': { $regex: query, $options: 'i' } },
          { tags: { $regex: query, $options: 'i' } }
        ]
      };
      
      const frameworksTotal = await AnalysisFramework.countDocuments(frameworksQuery);
      const frameworks = await AnalysisFramework.find(frameworksQuery)
        .skip(skip)
        .limit(limit)
        .sort({ category: 1, title: 1 });
      
      results.frameworks = {
        total: frameworksTotal,
        items: frameworks,
        page,
        totalPages: Math.ceil(frameworksTotal / limit)
      };
    }
    
    res.json(results);
  } catch (error) {
    console.error('Error searching:', error);
    res.status(500).json({ error: 'Failed to execute search' });
  }
};

/**
 * Get metadata for filtering options.
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 */
const getMetadata = async (req, res) => {
  try {
    // Get unique categories from rules
    const ruleCategories = await AstrologyRule.distinct('category');
    
    // Get unique subcategories from rules
    const ruleSubcategories = await AstrologyRule.distinct('subCategory');
    
    // Get unique subcategories from rules
    const ruleStrengths = await AstrologyRule.distinct('probabilityOrStrength');
    
    // Get unique houses from rules
    const houses = await AstrologyRule.distinct('housesInvolved');
    const flattenedHouses = houses.flat().filter(h => h);
    const uniqueHouses = [...new Set(flattenedHouses)];
    
    // Get unique planets from rules
    const planets = await AstrologyRule.distinct('planetsInvolved');
    const flattenedPlanets = planets.flat().filter(p => p);
    const uniquePlanets = [...new Set(flattenedPlanets)];
    
    // Get unique yogas from rules
    const yogas = await AstrologyRule.distinct('yogasInvolved');
    const flattenedYogas = yogas.flat().filter(y => y);
    const uniqueYogas = [...new Set(flattenedYogas)];
    
    // Get unique planets from rules
    const karkas = await AstrologyRule.distinct('karkasInvolved');
    const flattenedKarkas = karkas.flat().filter(k => k);
    const uniqueKarkas = [...new Set(flattenedKarkas)];
    
    // Get unique charts from rules
    const charts = await AstrologyRule.distinct('chartsConsidered');
    const flattenedCharts = charts.flat().filter(c => c);
    const uniqueCharts = [...new Set(flattenedCharts)];
    
    // Get unique lagnas from rules
    const lagnas = await AstrologyRule.distinct('lagnasInvolved');
    const flattenedLagnas = lagnas.flat().filter(l => l);
    const uniqueLagnas = [...new Set(flattenedLagnas)];
    
    // Get unique tags from rules
    const ruleTags = await AstrologyRule.distinct('tags');
    const flattenedRuleTags = ruleTags.flat().filter(t => t);
    const uniqueRuleTags = [...new Set(flattenedRuleTags)];
    
    // Get unique categories from frameworks
    const frameworkCategories = await AnalysisFramework.distinct('category');
    
    // Get unique tags from frameworks
    const frameworkTags = await AnalysisFramework.distinct('tags');
    const flattenedFrameworkTags = frameworkTags.flat().filter(t => t);
    const uniqueFrameworkTags = [...new Set(flattenedFrameworkTags)];
    
    res.json({
      rules: {
        categories: ruleCategories.sort(),
        subcategories: ruleSubcategories.filter(Boolean).sort(),
        probabilityOrStrength: ruleStrengths.filter(Boolean).sort(),
        housesInvolved: uniqueHouses.sort(),
        planetsInvolved: uniquePlanets.sort(),
        yogasInvolved: uniqueYogas.sort(),
        karkasInvolved: uniqueKarkas.sort(),
        chartsConsidered: uniqueCharts.sort(),
        lagnasInvolved: uniqueLagnas.sort(),
        tags: uniqueRuleTags.sort()
      },
      frameworks: {
        categories: frameworkCategories.sort(),
        tags: uniqueFrameworkTags.sort()
      }
    });
  } catch (error) {
    console.error('Error fetching metadata:', error);
    res.status(500).json({ error: 'Failed to fetch metadata' });
  }
};

module.exports = {
  search,
  getMetadata
};