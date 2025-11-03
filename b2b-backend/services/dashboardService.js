const { AstrologyRule, ValidationMetric, FeedbackItem } = require('../models');
const mongoose = require('mongoose');

/**
 * Dashboard service for validation metrics and insights
 */

/**
 * Get accuracy metrics by category
 * @param {Object} params - Parameters for filtering metrics
 * @param {Date} params.startDate - Optional start date
 * @param {Date} params.endDate - Optional end date
 * @returns {Promise<Object>} - Category-wise metrics
 */
const getAccuracyByCategory = async (params = {}) => {
  const { startDate, endDate } = params;
  
  // Build filter criteria
  const filter = {};
  if (startDate || endDate) {
    filter.validatedAt = {};
    if (startDate) filter.validatedAt.$gte = new Date(startDate);
    if (endDate) filter.validatedAt.$lte = new Date(endDate);
  }
  
  try {
    // Aggregate metrics by category
    const categoryMetrics = await ValidationMetric.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$category',
          totalPredictions: { $sum: 1 },
          correctPredictions: {
            $sum: { $cond: [{ $eq: ['$isCorrect', true] }, 1, 0] }
          },
          avgTemporalAccuracy: { $avg: '$temporalAccuracy' },
          avgDeviation: { $avg: '$deviationInDays' }
        }
      },
      {
        $project: {
          category: '$_id',
          totalPredictions: 1,
          correctPredictions: 1,
          accuracy: { 
            $cond: [
              { $eq: ['$totalPredictions', 0] },
              0,
              { $divide: ['$correctPredictions', '$totalPredictions'] }
            ]
          },
          avgTemporalAccuracy: 1,
          avgDeviation: 1
        }
      },
      { $sort: { accuracy: -1 } }
    ]);
    
    return {
      status: 'success',
      categoryMetrics
    };
  } catch (error) {
    console.error('Error getting accuracy by category:', error);
    throw error;
  }
};

/**
 * Get rule performance metrics
 * @param {Object} params - Parameters for filtering metrics
 * @param {string} params.category - Optional category filter
 * @param {Date} params.startDate - Optional start date
 * @param {Date} params.endDate - Optional end date
 * @param {number} params.limit - Optional limit for number of results
 * @returns {Promise<Object>} - Rule performance metrics
 */
const getRulePerformanceMetrics = async (params = {}) => {
  const { category, startDate, endDate, limit = 20 } = params;
  
  try {
    // Get validation metrics with rule IDs
    const validationRecords = await ValidationMetric.find({
      ...(category && { category }),
      ...(startDate && { validatedAt: { $gte: new Date(startDate) } }),
      ...(endDate && { validatedAt: { $lte: new Date(endDate) } })
    });
    
    // Map rules to their usage in correct/incorrect predictions
    const rulePerformance = {};
    
    validationRecords.forEach(record => {
      record.ruleIds.forEach(ruleId => {
        const ruleIdStr = ruleId.toString();
        
        if (!rulePerformance[ruleIdStr]) {
          rulePerformance[ruleIdStr] = {
            ruleId: ruleIdStr,
            totalUsage: 0,
            correctUsage: 0,
            incorrectUsage: 0,
            accuracyScore: 0
          };
        }
        
        rulePerformance[ruleIdStr].totalUsage += 1;
        
        if (record.isCorrect) {
          rulePerformance[ruleIdStr].correctUsage += 1;
        } else {
          rulePerformance[ruleIdStr].incorrectUsage += 1;
        }
      });
    });
    
    // Calculate accuracy scores for each rule
    Object.values(rulePerformance).forEach(rule => {
      rule.accuracyScore = rule.totalUsage > 0 ? 
        rule.correctUsage / rule.totalUsage : 0;
    });
    
    // Sort by accuracy and limit results
    const sortedRules = Object.values(rulePerformance)
      .sort((a, b) => b.accuracyScore - a.accuracyScore)
      .slice(0, limit);
    
    // Fetch additional rule details
    const ruleIds = sortedRules.map(rule => mongoose.Types.ObjectId(rule.ruleId));
    const ruleDetails = await AstrologyRule.find(
      { _id: { $in: ruleIds } },
      { category: 1, condition: 1, effect: 1, confidence: 1 }
    );
    
    // Merge performance metrics with rule details
    const detailedRuleMetrics = sortedRules.map(performance => {
      const details = ruleDetails.find(r => r._id.toString() === performance.ruleId);
      return {
        ...performance,
        category: details?.category || 'Unknown',
        condition: details?.condition || 'Unknown',
        effect: details?.effect || 'Unknown',
        confidenceScore: details?.confidence || 0
      };
    });
    
    return {
      status: 'success',
      ruleMetrics: detailedRuleMetrics
    };
  } catch (error) {
    console.error('Error getting rule performance metrics:', error);
    throw error;
  }
};

/**
 * Get feedback statistics
 * @param {Object} params - Parameters for filtering feedback
 * @param {Date} params.startDate - Optional start date
 * @param {Date} params.endDate - Optional end date
 * @returns {Promise<Object>} - Feedback statistics
 */
const getFeedbackStatistics = async (params = {}) => {
  const { startDate, endDate } = params;
  
  // Build filter criteria
  const filter = {};
  if (startDate || endDate) {
    filter.createdAt = {};
    if (startDate) filter.createdAt.$gte = new Date(startDate);
    if (endDate) filter.createdAt.$lte = new Date(endDate);
  }
  
  try {
    // Get overall feedback statistics
    const totalFeedback = await FeedbackItem.countDocuments(filter);
    const positiveFeedback = await FeedbackItem.countDocuments({
      ...filter,
      isAccurate: true
    });
    const negativeFeedback = await FeedbackItem.countDocuments({
      ...filter,
      isAccurate: false
    });
    
    // Calculate trend over time (by month)
    const feedbackTrend = await FeedbackItem.aggregate([
      { $match: filter },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          totalFeedback: { $sum: 1 },
          positiveFeedback: {
            $sum: { $cond: [{ $eq: ['$isAccurate', true] }, 1, 0] }
          },
          negativeFeedback: {
            $sum: { $cond: [{ $eq: ['$isAccurate', false] }, 1, 0] }
          }
        }
      },
      {
        $project: {
          _id: 0,
          year: '$_id.year',
          month: '$_id.month',
          totalFeedback: 1,
          positiveFeedback: 1,
          negativeFeedback: 1,
          positiveRate: {
            $cond: [
              { $eq: ['$totalFeedback', 0] },
              0,
              { $divide: ['$positiveFeedback', '$totalFeedback'] }
            ]
          }
        }
      },
      { $sort: { year: 1, month: 1 } }
    ]);
    
    // Identify rules with the most negative feedback
    const rulesWithNegativeFeedback = await FeedbackItem.aggregate([
      { $match: { ...filter, isAccurate: false } },
      { $unwind: '$ruleIds' },
      {
        $group: {
          _id: '$ruleIds',
          negativeFeedbackCount: { $sum: 1 }
        }
      },
      { $sort: { negativeFeedbackCount: -1 } },
      { $limit: 10 }
    ]);
    
    // Fetch details for rules with negative feedback
    const ruleIds = rulesWithNegativeFeedback.map(item => item._id);
    const ruleDetails = await AstrologyRule.find(
      { _id: { $in: ruleIds } },
      { category: 1, condition: 1, effect: 1 }
    );
    
    // Merge feedback data with rule details
    const detailedRulesFeedback = rulesWithNegativeFeedback.map(feedbackItem => {
      const details = ruleDetails.find(r => r._id.equals(feedbackItem._id));
      return {
        ruleId: feedbackItem._id,
        negativeFeedbackCount: feedbackItem.negativeFeedbackCount,
        category: details?.category || 'Unknown',
        condition: details?.condition || 'Unknown',
        effect: details?.effect || 'Unknown'
      };
    });
    
    return {
      status: 'success',
      feedbackStats: {
        totalFeedback,
        positiveFeedback,
        negativeFeedback,
        positiveRate: totalFeedback > 0 ? positiveFeedback / totalFeedback : 0,
        feedbackTrend,
        problematicRules: detailedRulesFeedback
      }
    };
  } catch (error) {
    console.error('Error getting feedback statistics:', error);
    throw error;
  }
};

/**
 * Get temporal accuracy metrics
 * @param {Object} params - Parameters for filtering metrics
 * @param {string} params.category - Optional category filter
 * @param {Date} params.startDate - Optional start date
 * @param {Date} params.endDate - Optional end date
 * @returns {Promise<Object>} - Temporal accuracy metrics
 */
const getTemporalAccuracyMetrics = async (params = {}) => {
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
    // Get overall temporal accuracy
    const metrics = await ValidationMetric.aggregate([
      { $match: filter },
      {
        $group: {
          _id: null,
          avgTemporalAccuracy: { $avg: '$temporalAccuracy' },
          avgDeviation: { $avg: '$deviationInDays' },
          minDeviation: { $min: '$deviationInDays' },
          maxDeviation: { $max: '$deviationInDays' },
          totalPredictions: { $sum: 1 },
          correctPredictions: {
            $sum: { $cond: [{ $eq: ['$isCorrect', true] }, 1, 0] }
          }
        }
      }
    ]);
    
    // Get distribution of deviation in days
    const deviationDistribution = await ValidationMetric.aggregate([
      { $match: filter },
      {
        $group: {
          _id: {
            // Group by deviation range (0-30, 31-60, 61-90, etc.)
            range: {
              $concat: [
                { $toString: { $multiply: [{ $floor: { $divide: ['$deviationInDays', 30] } }, 30] } },
                '-',
                { $toString: { $multiply: [{ $add: [{ $floor: { $divide: ['$deviationInDays', 30] } }, 1] }, 30] } }
              ]
            }
          },
          count: { $sum: 1 },
          avgAccuracy: { $avg: '$temporalAccuracy' }
        }
      },
      { $sort: { '_id.range': 1 } }
    ]);
    
    // Trend over time
    const temporalTrend = await ValidationMetric.aggregate([
      { $match: filter },
      {
        $group: {
          _id: {
            year: { $year: '$validatedAt' },
            month: { $month: '$validatedAt' }
          },
          avgTemporalAccuracy: { $avg: '$temporalAccuracy' },
          avgDeviation: { $avg: '$deviationInDays' },
          totalPredictions: { $sum: 1 }
        }
      },
      {
        $project: {
          _id: 0,
          year: '$_id.year',
          month: '$_id.month',
          avgTemporalAccuracy: 1,
          avgDeviation: 1,
          totalPredictions: 1
        }
      },
      { $sort: { year: 1, month: 1 } }
    ]);
    
    return {
      status: 'success',
      temporalMetrics: {
        overall: metrics.length > 0 ? metrics[0] : {
          avgTemporalAccuracy: 0,
          avgDeviation: 0,
          minDeviation: 0,
          maxDeviation: 0,
          totalPredictions: 0,
          correctPredictions: 0
        },
        deviationDistribution,
        temporalTrend
      }
    };
  } catch (error) {
    console.error('Error getting temporal accuracy metrics:', error);
    throw error;
  }
};

/**
 * Get validation metrics for a dashboard
 * @param {Object} params - Parameters for filtering metrics
 * @returns {Promise<Object>} - Dashboard metrics
 */
const getDashboardMetrics = async (params = {}) => {
  try {
    // Get all the metrics in parallel
    const [
      categoryMetricsResult,
      rulePerformanceResult,
      feedbackStatsResult,
      temporalMetricsResult
    ] = await Promise.all([
      getAccuracyByCategory(params),
      getRulePerformanceMetrics(params),
      getFeedbackStatistics(params),
      getTemporalAccuracyMetrics(params)
    ]);
    
    return {
      status: 'success',
      dashboardMetrics: {
        categoryMetrics: categoryMetricsResult.categoryMetrics,
        rulePerformance: rulePerformanceResult.ruleMetrics,
        feedbackStats: feedbackStatsResult.feedbackStats,
        temporalMetrics: temporalMetricsResult.temporalMetrics
      }
    };
  } catch (error) {
    console.error('Error getting dashboard metrics:', error);
    throw error;
  }
};

module.exports = {
  getAccuracyByCategory,
  getRulePerformanceMetrics,
  getFeedbackStatistics,
  getTemporalAccuracyMetrics,
  getDashboardMetrics
};