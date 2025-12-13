const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// Individual message schema
const ChatMessageSchema = new Schema({
  role: {
    type: String,
    enum: ['user', 'assistant', 'system'],
    required: true
  },
  content: {
    type: String,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  metadata: {
    frameworkUsed: {
      type: Schema.Types.ObjectId,
      ref: 'AnalysisFramework'
    },
    confidence: String,
    rulesApplied: [{
      type: Schema.Types.ObjectId,
      ref: 'AstrologyRule'
    }],
    agentType: String,
    processedResponse: String, // User-friendly version of the response
    additionalChartData: Schema.Types.Mixed, // Chart data fetched for this response
    thinkingProcessId: String, // This will store the messageId from backend
    sessionId: {
      type: Schema.Types.ObjectId,
      ref: 'ChatSession'
    },
    processingSteps: {
      frameworkAnalysis: Boolean,
      chartDataFetched: Number,
      responseProcessed: Boolean
    }
  }
}, { _id: false });

// Chat session schema
const ChatSessionSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  sessionStringId: {
    type: String,
    unique: true,
    sparse: true,
    index: true
  },
  title: {
    type: String,
    required: true,
    maxlength: 100,
    default: 'New Consultation'
  },
  agentType: {
    type: String,
    enum: ['general', 'marriage', 'career', 'health', 'timing', 'wealth', 'education'],
    default: 'general'
  },
  messages: [ChatMessageSchema],
  context: {
    userChart: {
      type: Schema.Types.Mixed // Store user chart data
    },
    currentFramework: {
      type: Schema.Types.ObjectId,
      ref: 'AnalysisFramework'
    },
    appliedRules: [{
      type: Schema.Types.ObjectId,
      ref: 'AstrologyRule'
    }],
    additionalChartData: Schema.Types.Mixed, // All chart data for this session
    sessionNotes: String,
    totalFrameworksUsed: {
      type: Number,
      default: 0
    },
    totalChartsAnalyzed: {
      type: Number,
      default: 0
    }
  },
  status: {
    type: String,
    enum: ['active', 'archived', 'ended'],
    default: 'active'
  },
  startedAt: {
    type: Date,
    default: Date.now
  },
  lastActiveAt: {
    type: Date,
    default: Date.now
  },
  endedAt: Date,
  // Performance metrics
  metrics: {
    totalMessages: {
      type: Number,
      default: 0
    },
    averageResponseTime: Number,
    userSatisfactionRating: Number,
    frameworkAccuracy: Number
  },
  // Report generation tracking
  reportGenerated: {
    type: Boolean,
    default: false
  },
  reportGeneratedAt: Date,
  reportMetadata: {
    reportId: String,
    reportType: String,
    confidence: String,
    frameworkUsed: String,
    rulesAppliedCount: Number,
    chartDataUsed: Number,
    generatedAt: Date
  }
});

// Indexes for better performance
ChatSessionSchema.index({ userId: 1, status: 1 });
ChatSessionSchema.index({ userId: 1, lastActiveAt: -1 });
ChatSessionSchema.index({ agentType: 1, status: 1 });

// Update lastActiveAt and metrics on save
ChatSessionSchema.pre('save', function (next) {
  this.lastActiveAt = Date.now();

  // Update message count
  this.metrics.totalMessages = this.messages.length;

  // Update framework usage count
  const frameworksUsed = this.messages.filter(msg =>
    msg.metadata && msg.metadata.frameworkUsed
  ).length;
  this.context.totalFrameworksUsed = frameworksUsed;

  // Update charts analyzed count
  const chartsAnalyzed = this.messages.reduce((total, msg) => {
    if (msg.metadata && msg.metadata.processingSteps) {
      return total + (msg.metadata.processingSteps.chartDataFetched || 0);
    }
    return total;
  }, 0);
  this.context.totalChartsAnalyzed = chartsAnalyzed;

  next();
});

// Instance method to add a message
ChatSessionSchema.methods.addMessage = function (role, content, metadata = {}) {
  this.messages.push({
    role,
    content,
    metadata
  });
  return this.save();
};

// Instance method to get last assistant message
ChatSessionSchema.methods.getLastAssistantMessage = function () {
  const assistantMessages = this.messages.filter(msg => msg.role === 'assistant');
  return assistantMessages[assistantMessages.length - 1] || null;
};

// Instance method to get message count by role
ChatSessionSchema.methods.getMessageCounts = function () {
  const counts = { user: 0, assistant: 0, system: 0 };
  (this.messages || []).forEach(msg => {
    counts[msg.role] = (counts[msg.role] || 0) + 1;
  });
  return counts;
};

// Instance method to update session title
ChatSessionSchema.methods.updateTitle = function (newTitle) {
  this.title = newTitle.substring(0, 100); // Ensure max length
  return this.save();
};

// Static method to get active sessions for a user
ChatSessionSchema.statics.getActiveSessions = function (userId, limit = 10) {
  return this.find({
    userId,
    status: 'active'
  })
    .select('_id title agentType lastActiveAt messages')
    .sort({ lastActiveAt: -1 })
    .limit(limit)
    .lean();
};

// Static method to get sessions by agent type
ChatSessionSchema.statics.getSessionsByAgent = function (userId, agentType, limit = 10) {
  return this.find({
    userId,
    agentType,
    status: { $ne: 'ended' }
  })
    .select('_id title status lastActiveAt messages')
    .sort({ lastActiveAt: -1 })
    .limit(limit)
    .lean();
};

// Static method to search sessions by title
ChatSessionSchema.statics.searchSessions = function (userId, searchTerm, limit = 10) {
  return this.find({
    userId,
    title: { $regex: searchTerm, $options: 'i' },
    status: { $ne: 'ended' }
  })
    .select('_id title agentType lastActiveAt')
    .sort({ lastActiveAt: -1 })
    .limit(limit)
    .lean();
};

// Static method to get session analytics for a user
ChatSessionSchema.statics.getUserAnalytics = function (userId) {
  return this.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId) } }, // <-- fix here
    {
      $group: {
        _id: '$agentType',
        totalSessions: { $sum: 1 },
        totalMessages: { $sum: '$metrics.totalMessages' },
        averageMessagesPerSession: { $avg: '$metrics.totalMessages' },
        lastActive: { $max: '$lastActiveAt' }
      }
    },
    { $sort: { totalSessions: -1 } }
  ]);
};

// Static method to cleanup old ended sessions
ChatSessionSchema.statics.cleanupOldSessions = function (daysOld = 90) {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - daysOld);

  return this.deleteMany({
    status: 'ended',
    endedAt: { $lt: cutoffDate }
  });
};

// Virtual for formatted last active time
ChatSessionSchema.virtual('lastActiveFormatted').get(function () {
  // Handle case where lastActiveAt is undefined or null
  if (!this.lastActiveAt) {
    return 'Unknown';
  }
  
  const now = new Date();
  const diffMs = now - this.lastActiveAt;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} minutes ago`;
  if (diffHours < 24) return `${diffHours} hours ago`;
  if (diffDays < 7) return `${diffDays} days ago`;
  return this.lastActiveAt.toLocaleDateString();
});

// Virtual for session summary
ChatSessionSchema.virtual('summary').get(function () {
  const messageCounts = this.getMessageCounts();
  return {
    id: this._id,
    title: this.title,
    agentType: this.agentType,
    status: this.status,
    messageCount: messageCounts.user + messageCounts.assistant,
    lastActive: this.lastActiveFormatted,
    hasFrameworkAnalysis: this.context.totalFrameworksUsed > 0,
    chartsAnalyzed: this.context.totalChartsAnalyzed || 0
  };
});

// Ensure virtuals are included in JSON output
ChatSessionSchema.set('toJSON', { virtuals: true });
ChatSessionSchema.set('toObject', { virtuals: true });

// module.exports = mongoose.model('ChatSession', ChatSessionSchema);