const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const agentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true
  },
  displayName: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  icon: {
    type: String,
    default: 'PsychologyIcon'
  },
  color: {
    type: String,
    enum: ['primary', 'secondary', 'success', 'error', 'warning', 'info'],
    default: 'primary'
  },
  category: {
    type: String,
    enum: ['general', 'marriage', 'career', 'health', 'timing', 'wealth', 'education', 'custom'],
    default: 'custom'
  },
  // Framework assignments
  assignedFrameworks: [{
    type: Schema.Types.ObjectId,
    ref: 'AnalysisFramework'
  }],
  frameworkCategories: [{
    type: String
  }], // Categories of frameworks this agent can access
  
  tokensRequired: {
    type: Number,
    required: true,
    default: 1
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isSystemAgent: {
    type: Boolean,
    default: false // Marks built-in agents vs admin-created ones
  },
  
  // AI Model Configuration
  modelConfig: {
    modelId: {
      type: String,
      default: 'gemini-2.0-flash'
    },
    temperature: {
      type: Number,
      default: 0.7,
      min: 0,
      max: 2
    },
    maxTokens: {
      type: Number,
      default: 3000
    },
    systemPrompt: {
      type: String,
      default: 'You are an expert astrologer providing personalized insights based on Vedic astrology principles.'
    }
  },
  
  // Agent capabilities and specializations
  specializations: [{
    type: String
  }], // e.g., ['marriage_timing', 'career_guidance', 'health_analysis']
  
  capabilities: {
    canAnalyzeMarriage: { type: Boolean, default: false },
    canAnalyzeCareer: { type: Boolean, default: false },
    canAnalyzeHealth: { type: Boolean, default: false },
    canAnalyzeTiming: { type: Boolean, default: false },
    canAnalyzeWealth: { type: Boolean, default: false },
    canGenerateReports: { type: Boolean, default: true }
  },
  
  // Usage statistics
  stats: {
    totalQueries: { type: Number, default: 0 },
    totalSessions: { type: Number, default: 0 },
    averageRating: { type: Number, default: 0 },
    lastUsed: Date
  },
  
  // Admin who created this agent
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  }
}, { 
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual to get framework count
agentSchema.virtual('frameworkCount').get(function() {
  return this.assignedFrameworks ? this.assignedFrameworks.length : 0;
});

// Virtual to get usage summary
agentSchema.virtual('usageSummary').get(function() {
  return {
    totalQueries: this.stats.totalQueries || 0,
    totalSessions: this.stats.totalSessions || 0,
    averageRating: this.stats.averageRating || 0,
    frameworksAssigned: this.frameworkCount
  };
});

// Index for better performance
agentSchema.index({ category: 1, isActive: 1 });
// agentSchema.index({ name: 1 });
agentSchema.index({ assignedFrameworks: 1 });
agentSchema.index({ isSystemAgent: 1, isActive: 1 });

// Instance method to add framework
agentSchema.methods.addFramework = function(frameworkId) {
  if (!this.assignedFrameworks.includes(frameworkId)) {
    this.assignedFrameworks.push(frameworkId);
  }
  return this.save();
};

// Instance method to remove framework
agentSchema.methods.removeFramework = function(frameworkId) {
  this.assignedFrameworks = this.assignedFrameworks.filter(
    id => !id.equals(frameworkId)
  );
  return this.save();
};

// Instance method to update usage stats
agentSchema.methods.incrementUsage = function(type = 'query') {
  if (type === 'query') {
    this.stats.totalQueries = (this.stats.totalQueries || 0) + 1;
  } else if (type === 'session') {
    this.stats.totalSessions = (this.stats.totalSessions || 0) + 1;
  }
  this.stats.lastUsed = new Date();
  return this.save();
};

// Static method to get available agents with framework info
agentSchema.statics.getAvailableAgents = function(includeFrameworks = false) {
  const query = this.find({ isActive: true });
  
  if (includeFrameworks) {
    query.populate({
      path: 'assignedFrameworks',
      select: 'title category description'
    });
  }
  
  return query.select('name displayName description icon color category frameworkCount capabilities')
    .sort({ isSystemAgent: -1, name: 1 });
};

// Static method to get agents by category
agentSchema.statics.getAgentsByCategory = function(category) {
  return this.find({ 
    category, 
    isActive: true 
  }).populate({
    path: 'assignedFrameworks',
    select: 'title category'
  });
};

// Pre-save hook to validate framework assignments
agentSchema.pre('save', function(next) {
  // Update framework categories based on assigned frameworks
  if (this.isModified('assignedFrameworks')) {
    // This will be populated in the route when frameworks are assigned
  }
  next();
});

module.exports = mongoose.model('Agent', agentSchema);