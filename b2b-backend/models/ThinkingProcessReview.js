const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// Individual step review schema
const StepReviewSchema = new Schema({
  stepId: {
    type: String,
    required: true
  },
  stepType: {
    type: String,
    required: true
  },
  rating: {
    type: Number,
    min: 1,
    max: 5,
    required: false
  },
  comment: {
    type: String,
    maxlength: 500
  },
  performanceIssues: [{
    type: {
      type: String,
      enum: [
        'slow_execution',
        'memory_usage_high',
        'incorrect_logic',
        'unnecessary_step',
        'missing_validation',
        'poor_error_handling',
        'inefficient_processing',
        'data_quality_issue',
        'other'
      ]
    },
    description: String,
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium'
    }
  }],
  optimizations: [{
    type: {
      type: String,
      enum: [
        'algorithm_improvement',
        'caching_strategy',
        'parallel_processing',
        'data_structure_optimization',
        'query_optimization',
        'memory_management',
        'error_handling_enhancement',
        'validation_improvement',
        'other'
      ]
    },
    suggestion: String,
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium'
    }
  }],
  reviewedAt: {
    type: Date,
    default: Date.now
  }
}, { _id: false });

// Thinking process review schema
const ThinkingProcessReviewSchema = new Schema({
  thinkingProcessId: {
    type: Schema.Types.ObjectId,
    ref: 'ThinkingProcess',
    required: true,
    unique: true,
    index: true
  },
  sessionId: {
    type: Schema.Types.ObjectId,
    ref: 'ChatSession',
    required: true,
    index: true
  },
  messageId: {
    type: String,
    required: true,
    index: true
  },
  reviewerId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  
  // Overall process assessment
  overallRating: {
    type: Number,
    min: 1,
    max: 5,
    required: true
  },
  processSummary: {
    type: String,
    required: true,
    maxlength: 500
  },
  
  // Process performance metrics
  processPerformance: {
    efficiency: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    accuracy: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    completeness: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    resourceUsage: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    errorHandling: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    }
  },
  
  // Technical analysis
  technicalAnalysis: {
    totalSteps: Number,
    averageStepDuration: Number,
    memoryPeakUsage: Number,
    errorCount: Number,
    warningCount: Number,
    successRate: Number,
    bottleneckSteps: [String], // Array of step IDs that are bottlenecks
    redundantSteps: [String], // Array of step IDs that seem redundant
    missingSteps: [String] // Description of steps that should have been included
  },
  
  // Individual step reviews
  stepReviews: [StepReviewSchema],
  
  // Process-level insights
  processStrengths: [{
    category: {
      type: String,
      enum: [
        'algorithm_design',
        'error_handling',
        'resource_management',
        'data_processing',
        'logic_flow',
        'performance_optimization',
        'validation_strategy',
        'other'
      ]
    },
    description: {
      type: String,
      required: true,
      maxlength: 200
    }
  }],
  
  processWeaknesses: [{
    category: {
      type: String,
      enum: [
        'algorithm_design',
        'error_handling',
        'resource_management',
        'data_processing',
        'logic_flow',
        'performance_optimization',
        'validation_strategy',
        'other'
      ]
    },
    description: {
      type: String,
      required: true,
      maxlength: 200
    },
    impact: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium'
    }
  }],
  
  // Optimization recommendations
  optimizationRecommendations: [{
    area: {
      type: String,
      enum: [
        'step_elimination',
        'step_reordering',
        'parallel_processing',
        'caching_strategy',
        'algorithm_improvement',
        'resource_optimization',
        'error_handling_enhancement',
        'validation_improvement',
        'other'
      ]
    },
    recommendation: {
      type: String,
      required: true,
      maxlength: 300
    },
    expectedImpact: {
      type: String,
      enum: ['low', 'medium', 'high', 'significant'],
      default: 'medium'
    },
    implementationDifficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard', 'complex'],
      default: 'medium'
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium'
    }
  }],
  
  // Agent-specific analysis
  agentSpecificAnalysis: {
    agentType: String,
    frameworkUsageEffectiveness: Number, // 1-5 rating
    ruleApplicationQuality: Number, // 1-5 rating
    chartDataUtilization: Number, // 1-5 rating
    responseQuality: Number, // 1-5 rating
    contextAwareness: Number // 1-5 rating
  },
  
  // Review metadata
  reviewStatus: {
    type: String,
    enum: ['draft', 'completed', 'requires_followup', 'escalated'],
    default: 'draft'
  },
  reviewType: {
    type: String,
    enum: ['routine', 'performance_issue', 'quality_assurance', 'training_data', 'optimization', 'error_analysis'],
    default: 'routine'
  },
  reviewNotes: {
    type: String,
    maxlength: 1000
  },
  tags: [{
    type: String,
    maxlength: 50
  }],
  
  // Performance flags
  flagged: {
    type: Boolean,
    default: false
  },
  flagReason: {
    type: String,
    enum: [
      'performance_bottleneck',
      'resource_intensive',
      'error_prone',
      'logic_issues',
      'optimization_needed',
      'training_required',
      'other'
    ]
  },
  
  // Training data potential
  trainingDataCandidate: {
    type: Boolean,
    default: false
  },
  trainingDataType: {
    type: String,
    enum: [
      'positive_example',
      'negative_example',
      'edge_case',
      'optimization_case',
      'error_case',
      'best_practice'
    ]
  },
  
  // Timestamps
  reviewedAt: {
    type: Date,
    default: Date.now
  },
  lastUpdatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes for better performance
ThinkingProcessReviewSchema.index({ reviewerId: 1, reviewedAt: -1 });
ThinkingProcessReviewSchema.index({ sessionId: 1, reviewedAt: -1 });
ThinkingProcessReviewSchema.index({ 'processPerformance.efficiency': 1 });
ThinkingProcessReviewSchema.index({ flagged: 1, reviewStatus: 1 });
ThinkingProcessReviewSchema.index({ trainingDataCandidate: 1 });
ThinkingProcessReviewSchema.index({ 'agentSpecificAnalysis.agentType': 1 });

// Update lastUpdatedAt before save
ThinkingProcessReviewSchema.pre('save', function(next) {
  this.lastUpdatedAt = new Date();
  next();
});

// Instance methods
ThinkingProcessReviewSchema.methods.addStepReview = function(stepId, stepType, reviewData) {
  const existingReview = this.stepReviews.find(r => r.stepId === stepId);
  
  if (existingReview) {
    Object.assign(existingReview, reviewData, { reviewedAt: new Date() });
  } else {
    this.stepReviews.push({
      stepId,
      stepType,
      ...reviewData,
      reviewedAt: new Date()
    });
  }
  
  return this.save();
};

ThinkingProcessReviewSchema.methods.addProcessStrength = function(category, description) {
  this.processStrengths.push({ category, description });
  return this.save();
};

ThinkingProcessReviewSchema.methods.addProcessWeakness = function(category, description, impact = 'medium') {
  this.processWeaknesses.push({ category, description, impact });
  return this.save();
};

ThinkingProcessReviewSchema.methods.addOptimizationRecommendation = function(area, recommendation, expectedImpact = 'medium', implementationDifficulty = 'medium', priority = 'medium') {
  this.optimizationRecommendations.push({
    area,
    recommendation,
    expectedImpact,
    implementationDifficulty,
    priority
  });
  return this.save();
};

ThinkingProcessReviewSchema.methods.flagForReview = function(reason, notes) {
  this.flagged = true;
  this.flagReason = reason;
  if (notes) this.reviewNotes = notes;
  return this.save();
};

ThinkingProcessReviewSchema.methods.markAsTrainingData = function(type) {
  this.trainingDataCandidate = true;
  this.trainingDataType = type;
  return this.save();
};

// Static methods
ThinkingProcessReviewSchema.statics.getReviewsByReviewer = function(reviewerId, limit = 20) {
  return this.find({ reviewerId })
    .populate('thinkingProcessId', 'userQuery agentType startTime totalDuration success')
    .populate('sessionId', 'title agentType startedAt')
    .sort({ reviewedAt: -1 })
    .limit(limit);
};

ThinkingProcessReviewSchema.statics.getPerformanceAnalytics = function(dateRange = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - dateRange);
  
  return this.aggregate([
    { $match: { reviewedAt: { $gte: startDate } } },
    {
      $group: {
        _id: null,
        avgOverallRating: { $avg: '$overallRating' },
        avgEfficiency: { $avg: '$processPerformance.efficiency' },
        avgAccuracy: { $avg: '$processPerformance.accuracy' },
        avgCompleteness: { $avg: '$processPerformance.completeness' },
        avgResourceUsage: { $avg: '$processPerformance.resourceUsage' },
        avgErrorHandling: { $avg: '$processPerformance.errorHandling' },
        totalReviews: { $sum: 1 },
        flaggedCount: { 
          $sum: { $cond: ['$flagged', 1, 0] } 
        },
        trainingDataCount: {
          $sum: { $cond: ['$trainingDataCandidate', 1, 0] }
        }
      }
    }
  ]);
};

ThinkingProcessReviewSchema.statics.getAgentTypeAnalytics = function(dateRange = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - dateRange);
  
  return this.aggregate([
    { $match: { reviewedAt: { $gte: startDate } } },
    {
      $group: {
        _id: '$agentSpecificAnalysis.agentType',
        avgOverallRating: { $avg: '$overallRating' },
        avgEfficiency: { $avg: '$processPerformance.efficiency' },
        avgFrameworkUsage: { $avg: '$agentSpecificAnalysis.frameworkUsageEffectiveness' },
        avgRuleApplication: { $avg: '$agentSpecificAnalysis.ruleApplicationQuality' },
        totalReviews: { $sum: 1 },
        flaggedCount: { 
          $sum: { $cond: ['$flagged', 1, 0] } 
        }
      }
    },
    { $sort: { avgOverallRating: -1 } }
  ]);
};

ThinkingProcessReviewSchema.statics.getOptimizationInsights = function(dateRange = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - dateRange);
  
  return this.aggregate([
    { $match: { reviewedAt: { $gte: startDate } } },
    { $unwind: '$optimizationRecommendations' },
    {
      $group: {
        _id: '$optimizationRecommendations.area',
        count: { $sum: 1 },
        avgExpectedImpact: { 
          $avg: {
            $switch: {
              branches: [
                { case: { $eq: ['$optimizationRecommendations.expectedImpact', 'low'] }, then: 1 },
                { case: { $eq: ['$optimizationRecommendations.expectedImpact', 'medium'] }, then: 2 },
                { case: { $eq: ['$optimizationRecommendations.expectedImpact', 'high'] }, then: 3 },
                { case: { $eq: ['$optimizationRecommendations.expectedImpact', 'significant'] }, then: 4 }
              ],
              default: 2
            }
          }
        },
        urgentCount: {
          $sum: { 
            $cond: [
              { $eq: ['$optimizationRecommendations.priority', 'urgent'] }, 
              1, 
              0
            ] 
          }
        }
      }
    },
    { $sort: { count: -1 } }
  ]);
};

// Virtual for average performance score
ThinkingProcessReviewSchema.virtual('averagePerformanceScore').get(function() {
  const { efficiency, accuracy, completeness, resourceUsage, errorHandling } = this.processPerformance;
  return ((efficiency + accuracy + completeness + resourceUsage + errorHandling) / 5).toFixed(2);
});

// Virtual for agent performance score
ThinkingProcessReviewSchema.virtual('agentPerformanceScore').get(function() {
  if (!this.agentSpecificAnalysis) return null;
  
  const {
    frameworkUsageEffectiveness,
    ruleApplicationQuality,
    chartDataUtilization,
    responseQuality,
    contextAwareness
  } = this.agentSpecificAnalysis;
  
  const validScores = [
    frameworkUsageEffectiveness,
    ruleApplicationQuality,
    chartDataUtilization,
    responseQuality,
    contextAwareness
  ].filter(score => score != null);
  
  if (validScores.length === 0) return null;
  
  return (validScores.reduce((sum, score) => sum + score, 0) / validScores.length).toFixed(2);
});

// Virtual for review summary
ThinkingProcessReviewSchema.virtual('reviewSummary').get(function() {
  return {
    thinkingProcessId: this.thinkingProcessId,
    messageId: this.messageId,
    overallRating: this.overallRating,
    averagePerformanceScore: this.averagePerformanceScore,
    agentPerformanceScore: this.agentPerformanceScore,
    stepReviewCount: this.stepReviews.length,
    strengthsCount: this.processStrengths.length,
    weaknessesCount: this.processWeaknesses.length,
    optimizationCount: this.optimizationRecommendations.length,
    flagged: this.flagged,
    trainingDataCandidate: this.trainingDataCandidate,
    reviewStatus: this.reviewStatus,
    reviewedAt: this.reviewedAt
  };
});

// Ensure virtuals are included in JSON output
ThinkingProcessReviewSchema.set('toJSON', { virtuals: true });
ThinkingProcessReviewSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('ThinkingProcessReview', ThinkingProcessReviewSchema);