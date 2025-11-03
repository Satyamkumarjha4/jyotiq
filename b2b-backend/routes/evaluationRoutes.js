// ========================
// Enhanced Backend: API Routes
// ========================

const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const router = express.Router();
const frameworkEvaluationService = require('../services/frameworkEvaluationService');
const { AnalysisFramework } = require('../models');

// Ensure uploads/evaluation directory exists
const uploadDir = path.join(__dirname, '..', 'uploads', 'evaluation');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure multer for CSV file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/evaluation/');
  },
  filename: (req, file, cb) => {
    cb(null, `dataset_${Date.now()}_${file.originalname}`);
  }
});

const upload = multer({ 
  storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/csv' || path.extname(file.originalname) === '.csv') {
      cb(null, true);
    } else {
      cb(new Error('Only CSV files are allowed'));
    }
  }
});

/**
 * Upload and analyze evaluation dataset
 */
router.post('/dataset/upload', upload.single('csvFile'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No CSV file uploaded' });
    }

    const { datasetName } = req.body;
    const csvFilePath = req.file.path;

    // console.log(`📊 Processing uploaded dataset: ${req.file.originalname}`);

    const result = await frameworkEvaluationService.loadEvaluationDataset(
      csvFilePath, 
      datasetName || req.file.filename
    );

    res.json({
      success: true,
      message: 'Dataset loaded and analyzed successfully',
      ...result
    });

  } catch (error) {
    console.error('Error uploading dataset:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

/**
 * Get available datasets with detailed metadata
 */
router.get('/datasets', async (req, res) => {
  try {
    const datasets = frameworkEvaluationService.getAvailableDatasets();
    res.json({
      success: true,
      datasets
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

/**
 * Get detailed dataset information including available metrics
 */
router.get('/dataset/:datasetName/details', async (req, res) => {
  try {
    const { datasetName } = req.params;
    const datasets = frameworkEvaluationService.getAvailableDatasets();
    const dataset = datasets.find(d => d.name === datasetName);
    
    if (!dataset) {
      return res.status(404).json({ 
        success: false, 
        error: 'Dataset not found' 
      });
    }

    // Get sample records for preview
    const sampleSize = 3;
    const sampleRecords = dataset.records ? dataset.records.slice(0, sampleSize) : [];

    res.json({
      success: true,
      dataset: {
        ...dataset,
        sampleRecords,
        totalColumns: dataset.columns?.length || 0,
        availableMetricCount: Object.values(dataset.availableMetrics || {})
          .flat().length
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

/**
 * Enhanced framework evaluation with flexible metrics
 */
router.post('/framework/:frameworkId/evaluate', async (req, res) => {
  try {
    const { frameworkId } = req.params;
    const {
      datasetName = 'default',
      maxRecords = 20,
      selectedMetrics = [],
      customRules = [],
      evaluationMode = 'comprehensive',
      includeTimingAnalysis = false
    } = req.body;

    // console.log(`🧪 Starting enhanced evaluation for framework ${frameworkId}`);
    // console.log(`📊 Metrics to evaluate: ${selectedMetrics.length}`);
    // console.log(`⚖️ Custom rules: ${customRules.length}`);

    // Validate inputs
    if (selectedMetrics.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'At least one evaluation metric must be selected'
      });
    }

    const evaluationConfig = {
      maxRecords: Math.min(parseInt(maxRecords), 100),
      selectedMetrics,
      customRules,
      evaluationMode,
      includeTimingAnalysis
    };

    const result = await frameworkEvaluationService.evaluateFramework(
      frameworkId,
      datasetName,
      evaluationConfig
    );

    res.json({
      success: true,
      message: 'Enhanced evaluation completed successfully',
      ...result
    });

  } catch (error) {
    console.error('Error running enhanced evaluation:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

/**
 * Get framework details for evaluation setup
 */
router.get('/framework/:frameworkId/details', async (req, res) => {
  try {
    const { frameworkId } = req.params;
    
    const framework = await AnalysisFramework.findById(frameworkId)
      .populate('analysisSteps.rulesToApplyRef', 'title description category')
      .lean();

    if (!framework) {
      return res.status(404).json({ 
        success: false, 
        error: 'Framework not found' 
      });
    }

    // Add rule counts and step analysis
    const enhancedFramework = {
      ...framework,
      totalSteps: framework.analysisSteps.length,
      totalRules: framework.analysisSteps.reduce((sum, step) => 
        sum + (step.rulesToApplyRef?.length || 0), 0
      ),
      stepSummary: framework.analysisSteps.map(step => ({
        stepNumber: step.stepNumber,
        stepTitle: step.stepTitle,
        ruleCount: step.rulesToApplyRef?.length || 0,
        hasYogas: step.yogasToCheck?.length > 0,
        hasDashaPoints: step.dashaAnalysisPoints?.length > 0,
        hasTransitPoints: step.transitAnalysisPoints?.length > 0
      }))
    };

    res.json({
      success: true,
      framework: enhancedFramework
    });

  } catch (error) {
    console.error('Error loading framework details:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

/**
 * Get detailed evaluation results with metric breakdown
 */
router.get('/results/:evaluationId', async (req, res) => {
  try {
    const { evaluationId } = req.params;
    const results = frameworkEvaluationService.getEvaluationResults(evaluationId);

    if (!results) {
      return res.status(404).json({ 
        success: false, 
        error: 'Evaluation results not found' 
      });
    }

    // Enhance results with additional analytics
    const enhancedResults = {
      ...results,
      analytics: {
        metricPerformanceRanking: Object.entries(results.metricResults || {})
          .map(([metric, data]) => ({
            metric,
            accuracy: data.accuracy,
            totalTests: data.totalTests,
            successRate: data.correctPredictions / Math.max(data.totalTests, 1)
          }))
          .sort((a, b) => b.accuracy - a.accuracy),
        
        recordPerformanceDistribution: {
          excellent: results.recordResults.filter(r => r.accuracy >= 80).length,
          good: results.recordResults.filter(r => r.accuracy >= 60 && r.accuracy < 80).length,
          fair: results.recordResults.filter(r => r.accuracy >= 40 && r.accuracy < 60).length,
          poor: results.recordResults.filter(r => r.accuracy < 40).length
        },

        timeAnalysis: {
          averageTimePerRecord: results.totalDuration / Math.max(results.totalRecords, 1),
          estimatedTimeFor100Records: (results.totalDuration / Math.max(results.totalRecords, 1)) * 100
        }
      }
    };

    res.json({
      success: true,
      results: enhancedResults
    });

  } catch (error) {
    console.error('Error retrieving evaluation results:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

/**
 * Get evaluation results summary for analytics
 */
router.get('/results', async (req, res) => {
  try {
    const { frameworkId, limit = 50 } = req.query;
    
    let results = frameworkEvaluationService.getAllEvaluationResults();
    
    // Filter by framework if specified
    if (frameworkId) {
      results = results.filter(r => r.frameworkId === frameworkId);
    }

    // Limit results
    results = results.slice(0, parseInt(limit));

    // Add summary statistics
    const summary = {
      totalEvaluations: results.length,
      averageAccuracy: results.length > 0 
        ? results.reduce((sum, r) => sum + (r.summary?.overallAccuracy || 0), 0) / results.length
        : 0,
      totalRecordsTested: results.reduce((sum, r) => sum + r.totalRecords, 0),
      frameworkDistribution: results.reduce((acc, r) => {
        acc[r.frameworkTitle] = (acc[r.frameworkTitle] || 0) + 1;
        return acc;
      }, {}),
      recentEvaluations: results
        .sort((a, b) => new Date(b.startTime) - new Date(a.startTime))
        .slice(0, 10)
        .map(r => ({
          evaluationId: r.evaluationId,
          frameworkTitle: r.frameworkTitle,
          accuracy: r.summary?.overallAccuracy,
          recordCount: r.totalRecords,
          startTime: r.startTime
        }))
    };

    res.json({
      success: true,
      evaluations: results,
      summary
    });
  } catch (error) {
    console.error('Error retrieving evaluation results:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

/**
 * Export evaluation results to CSV
 */
router.get('/results/:evaluationId/export', async (req, res) => {
  try {
    const { evaluationId } = req.params;
    const results = frameworkEvaluationService.getEvaluationResults(evaluationId);

    if (!results) {
      return res.status(404).json({ 
        success: false, 
        error: 'Evaluation results not found' 
      });
    }

    // Create CSV content
    const csvHeaders = [
      'Record Name',
      'Overall Accuracy',
      'Metric',
      'Predicted Value',
      'Actual Value',
      'Metric Accuracy',
      'Is Correct'
    ];

    const csvRows = [];
    results.recordResults.forEach(record => {
      if (record.comparison && record.comparison.metricComparisons) {
        record.comparison.metricComparisons.forEach(metric => {
          csvRows.push([
            record.recordName,
            record.accuracy.toFixed(2),
            metric.metric,
            metric.predicted,
            metric.actual,
            metric.accuracy?.toFixed(2) || '0',
            metric.isCorrect ? 'Yes' : 'No'
          ]);
        });
      }
    });

    const csvContent = [csvHeaders, ...csvRows]
      .map(row => row.map(field => `"${field}"`).join(','))
      .join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="evaluation_${evaluationId}.csv"`);
    res.send(csvContent);

  } catch (error) {
    console.error('Error exporting evaluation results:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

/**
 * Get frameworks available for evaluation with enhanced metadata
 */
router.get('/frameworks', async (req, res) => {
  try {
    const frameworks = await AnalysisFramework.find({})
      .populate('analysisSteps.rulesToApplyRef', 'title category')
      .select('_id title category description mainQuestionAddressed complexityLevel analysisSteps keyAstrologicalFactorsSummary')
      .lean();

    const enhancedFrameworks = frameworks.map(framework => ({
      ...framework,
      totalSteps: framework.analysisSteps?.length || 0,
      totalRules: framework.analysisSteps?.reduce((sum, step) => 
        sum + (step.rulesToApplyRef?.length || 0), 0) || 0,
      hasYogaAnalysis: framework.analysisSteps?.some(step => 
        step.yogasToCheck?.length > 0) || false,
      hasDashaAnalysis: framework.analysisSteps?.some(step => 
        step.dashaAnalysisPoints?.length > 0) || false,
      hasTransitAnalysis: framework.analysisSteps?.some(step => 
        step.transitAnalysisPoints?.length > 0) || false
    }));

    res.json({
      success: true,
      frameworks: enhancedFrameworks
    });
  } catch (error) {
    console.error('Error loading frameworks:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

/**
 * Clear old evaluation results with enhanced filtering
 */
router.delete('/results/cleanup', async (req, res) => {
  try {
    const { 
      olderThanHours = 24, 
      frameworkId, 
      keepSuccessful = false 
    } = req.body;
    
    let deletedCount = 0;
    const allResults = frameworkEvaluationService.getAllEvaluationResults();
    const cutoffTime = Date.now() - (olderThanHours * 60 * 60 * 1000);
    
    allResults.forEach(result => {
      const shouldDelete = new Date(result.startTime).getTime() < cutoffTime &&
        (!frameworkId || result.frameworkId === frameworkId) &&
        (!keepSuccessful || (result.summary?.overallAccuracy || 0) < 70);
      
      if (shouldDelete) {
        frameworkEvaluationService.evaluationResults.delete(result.evaluationId);
        deletedCount++;
      }
    });
    
    res.json({
      success: true,
      message: `Cleaned up ${deletedCount} evaluation results`,
      deletedCount,
      remainingCount: frameworkEvaluationService.getAllEvaluationResults().length
    });
  } catch (error) {
    console.error('Error cleaning up evaluation results:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

module.exports = router;