const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// Individual message review schema
const MessageReviewSchema = new Schema({
  messageIndex: {
    type: Number,
    required: true
  },
  messageRole: {
    type: String,
    enum: ['user', 'assistant', 'system'],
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
    required: false,
    maxlength: 1000
  },
  issues: [{
    type: {
      type: String,
      enum: [
        'accuracy_issue',
        'inappropriate_response',
        'incomplete_response',
        'framework_misuse',
        'rule_misapplication',
        'tone_issue',
        'technical_error',
        'other'
      ]
    },
    description: String
  }],
  positives: [{
    type: {
      type: String,
      enum: [
        'accurate_analysis',
        'good_framework_use',
        'appropriate_tone',
        'comprehensive_response',
        'helpful_guidance',
        'good_rule_application',
        'technical_excellence',
        'other'
      ]
    },
    description: String
  }],
  reviewedAt: {
    type: Date,
    default: Date.now
  }
}, { _id: false });

// Chat session review schema
const ChatReviewSchema = new Schema({
  sessionId: {
    type: Schema.Types.ObjectId,
    ref: 'ChatSession',
    required: true,
    unique: true,
    index: true
  },
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  reviewerId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  
  // Overall session assessment
  overallRating: {
    type: Number,
    min: 1,
    max: 5,
    required: true
  },
  sessionSummary: {
    type: String,
    required: true,
    maxlength: 500
  },
  
  // Agent performance metrics
  agentPerformance: {
    accuracy: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    responsiveness: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    frameworkUsage: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    ruleApplication: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    userSatisfaction: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    }
  },
  
  // Individual message reviews
  messageReviews: [MessageReviewSchema],
  
  // Session-level insights
  strengths: [{
    category: {
      type: String,
      enum: [
        'framework_selection',
        'rule_application',
        'response_quality',
        'user_interaction',
        'technical_accuracy',
        'problem_solving',
        'guidance_quality',
        'other'
      ]
    },
    description: {
      type: String,
      required: true,
      maxlength: 200
    }
  }],
  
  weaknesses: [{
    category: {
      type: String,
      enum: [
        'framework_selection',
        'rule_application',
        'response_quality',
        'user_interaction',
        'technical_accuracy',
        'problem_solving',
        'guidance_quality',
        'other'
      ]
    },
    description: {
      type: String,
      required: true,
      maxlength: 200
    },
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium'
    }
  }],
  
  // Improvement suggestions
  improvements: [{
    area: {
      type: String,
      enum: [
        'agent_training',
        'framework_tuning',
        'rule_refinement',
        'response_templates',
        'user_experience',
        'technical_infrastructure',
        'other'
      ]
    },
    suggestion: {
      type: String,
      required: true,
      maxlength: 300
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium'
    }
  }],
  
  // Review metadata
  reviewStatus: {
    type: String,
    enum: ['draft', 'completed', 'requires_followup'],
    default: 'draft'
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
      'poor_performance',
      'user_complaint',
      'technical_issues',
      'training_data',
      'quality_assurance',
      'other'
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
ChatReviewSchema.index({ reviewerId: 1, reviewedAt: -1 });
ChatReviewSchema.index({ userId: 1, reviewedAt: -1 });
ChatReviewSchema.index({ 'agentPerformance.accuracy': 1 });
ChatReviewSchema.index({ flagged: 1, reviewStatus: 1 });
ChatReviewSchema.index({ tags: 1 });

// Update lastUpdatedAt before save
ChatReviewSchema.pre('save', function(next) {
  this.lastUpdatedAt = new Date();
  next();
});

// Instance methods
ChatReviewSchema.methods.addMessageReview = function(messageIndex, messageRole, reviewData) {
  const existingReview = this.messageReviews.find(r => r.messageIndex === messageIndex);
  
  if (existingReview) {
    Object.assign(existingReview, reviewData, { reviewedAt: new Date() });
  } else {
    this.messageReviews.push({
      messageIndex,
      messageRole,
      ...reviewData,
      reviewedAt: new Date()
    });
  }
  
  return this.save();
};

ChatReviewSchema.methods.addStrength = function(category, description) {
  this.strengths.push({ category, description });
  return this.save();
};

ChatReviewSchema.methods.addWeakness = function(category, description, severity = 'medium') {
  this.weaknesses.push({ category, description, severity });
  return this.save();
};

ChatReviewSchema.methods.addImprovement = function(area, suggestion, priority = 'medium') {
  this.improvements.push({ area, suggestion, priority });
  return this.save();
};

ChatReviewSchema.methods.flagForReview = function(reason, notes) {
  this.flagged = true;
  this.flagReason = reason;
  if (notes) this.reviewNotes = notes;
  return this.save();
};

// Static methods
ChatReviewSchema.statics.getReviewsByReviewer = function(reviewerId, limit = 20) {
  return this.find({ reviewerId })
    .populate('sessionId', 'title agentType startedAt')
    .populate('userId', 'name email')
    .sort({ reviewedAt: -1 })
    .limit(limit);
};

ChatReviewSchema.statics.getReviewsByUser = function(userId, limit = 20) {
  return this.find({ userId })
    .populate('sessionId', 'title agentType startedAt')
    .populate('reviewerId', 'name email')
    .sort({ reviewedAt: -1 })
    .limit(limit);
};

ChatReviewSchema.statics.getPerformanceAnalytics = function(dateRange = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - dateRange);
  
  return this.aggregate([
    { $match: { reviewedAt: { $gte: startDate } } },
    {
      $group: {
        _id: null,
        avgOverallRating: { $avg: '$overallRating' },
        avgAccuracy: { $avg: '$agentPerformance.accuracy' },
        avgResponsiveness: { $avg: '$agentPerformance.responsiveness' },
        avgFrameworkUsage: { $avg: '$agentPerformance.frameworkUsage' },
        avgRuleApplication: { $avg: '$agentPerformance.ruleApplication' },
        avgUserSatisfaction: { $avg: '$agentPerformance.userSatisfaction' },
        totalReviews: { $sum: 1 },
        flaggedCount: { 
          $sum: { $cond: ['$flagged', 1, 0] } 
        }
      }
    }
  ]);
};

ChatReviewSchema.statics.getAgentTypeAnalytics = function(dateRange = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - dateRange);
  
  return this.aggregate([
    { $match: { reviewedAt: { $gte: startDate } } },
    {
      $lookup: {
        from: 'chatsessions',
        localField: 'sessionId',
        foreignField: '_id',
        as: 'session'
      }
    },
    { $unwind: '$session' },
    {
      $group: {
        _id: '$session.agentType',
        avgOverallRating: { $avg: '$overallRating' },
        avgAccuracy: { $avg: '$agentPerformance.accuracy' },
        totalReviews: { $sum: 1 },
        flaggedCount: { 
          $sum: { $cond: ['$flagged', 1, 0] } 
        }
      }
    },
    { $sort: { avgOverallRating: -1 } }
  ]);
};

// Virtual for average performance score
ChatReviewSchema.virtual('averagePerformanceScore').get(function() {
  const { accuracy, responsiveness, frameworkUsage, ruleApplication, userSatisfaction } = this.agentPerformance;
  return ((accuracy + responsiveness + frameworkUsage + ruleApplication + userSatisfaction) / 5).toFixed(2);
});

// Virtual for review summary
ChatReviewSchema.virtual('reviewSummary').get(function() {
  return {
    sessionId: this.sessionId,
    overallRating: this.overallRating,
    averagePerformance: this.averagePerformanceScore,
    messageReviewCount: this.messageReviews.length,
    strengthsCount: this.strengths.length,
    weaknessesCount: this.weaknesses.length,
    improvementsCount: this.improvements.length,
    flagged: this.flagged,
    reviewStatus: this.reviewStatus,
    reviewedAt: this.reviewedAt
  };
});

// Ensure virtuals are included in JSON output
ChatReviewSchema.set('toJSON', { virtuals: true });
ChatReviewSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('ChatReview', ChatReviewSchema);