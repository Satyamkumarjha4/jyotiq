const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const BusinessSchema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  contactPerson: {
    type: String,
    required: true,
    trim: true
  },
  phone: {
    type: String,
    required: false,
    trim: true
  },
  address: {
    street: String,
    city: String,
    state: String,
    country: String,
    pincode: String
  },
  website: {
    type: String,
    required: false,
    trim: true
  },
  description: {
    type: String,
    required: false,
    trim: true
  },
  // Business type for categorization
  businessType: {
    type: String,
    enum: ['astrology_service', 'wellness_center', 'consultant', 'platform', 'other'],
    default: 'astrology_service'
  },
  // Current subscription plan
  currentPlan: {
    type: String,
    enum: ['A', 'B', 'C'],
    default: 'A',
    required: true
  },
  // Plan preferences and configurations
  planConfig: {
    useCustomRulesOnly: {
      type: Boolean,
      default: false // Only relevant for Plan C
    },
    allowRuleGeneration: {
      type: Boolean,
      default: true // Relevant for Plan B and C
    },
    maxCustomRules: {
      type: Number,
      default: 100 // Limit for Plan C
    },
    customRulesCount: {
      type: Number,
      default: 0
    },
    // Feature flags
    features: {
      customBranding: { type: Boolean, default: false },
      whiteLabel: { type: Boolean, default: false },
      apiAccess: { type: Boolean, default: false },
      advancedAnalytics: { type: Boolean, default: false }
    }
  },
  // Billing and subscription info
  subscription: {
    isActive: {
      type: Boolean,
      default: true
    },
    startDate: {
      type: Date,
      default: Date.now
    },
    endDate: {
      type: Date,
      required: false
    },
    billingCycle: {
      type: String,
      enum: ['monthly', 'quarterly', 'yearly'],
      default: 'monthly'
    },
    lastPaymentDate: {
      type: Date,
      required: false
    },
    nextPaymentDate: {
      type: Date,
      required: false
    }
  },
  // Usage statistics
  usage: {
    totalQueries: {
      type: Number,
      default: 0
    },
    queriesThisMonth: {
      type: Number,
      default: 0
    },
    lastQueryDate: {
      type: Date,
      required: false
    },
    activeUsers: {
      type: Number,
      default: 0
    }
  },
  // API credentials for Plan B and C
  apiCredentials: {
    apiKey: {
      type: String,
      required: false,
      unique: true,
      sparse: true
    },
    apiSecret: {
      type: String,
      required: false
    },
    webhookUrl: {
      type: String,
      required: false
    }
  },
  // Status and management
  status: {
    type: String,
    enum: ['active', 'inactive', 'suspended', 'trial'],
    default: 'trial'
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  notes: {
    type: String,
    required: false
  },
  // Admin management
  assignedToAdmin: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: false
  },
  // Metadata
  metadata: {
    source: {
      type: String,
      enum: ['direct', 'referral', 'partner', 'marketing'],
      default: 'direct'
    },
    tags: [String],
    customFields: Schema.Types.Mixed
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for getting plan name
BusinessSchema.virtual('planName').get(function() {
  const planNames = {
    'A': 'Basic Astrology',
    'B': 'Managed Predictions', 
    'C': 'Hybrid Custom Rules'
  };
  return planNames[this.currentPlan] || 'Unknown Plan';
});

// Virtual for active users
BusinessSchema.virtual('activeUsersCount', {
  ref: 'User',
  localField: '_id',
  foreignField: 'businessId',
  count: true
});

// Pre-save middleware to generate API key for Plan B and C
BusinessSchema.pre('save', function(next) {
  // Generate API key for Plan B and C if not exists
  if ((this.currentPlan === 'B' || this.currentPlan === 'C') && !this.apiCredentials.apiKey) {
    this.apiCredentials.apiKey = this.generateApiKey();
    this.apiCredentials.apiSecret = this.generateApiSecret();
  }
  
  // Reset usage counters if needed
  if (this.isModified('subscription.startDate')) {
    this.usage.queriesThisMonth = 0;
  }
  
  next();
});

// Instance method to generate API key
BusinessSchema.methods.generateApiKey = function() {
  const crypto = require('crypto');
  return 'biz_' + crypto.randomBytes(16).toString('hex');
};

// Instance method to generate API secret
BusinessSchema.methods.generateApiSecret = function() {
  const crypto = require('crypto');
  return crypto.randomBytes(32).toString('hex');
};

// Instance method to check plan access
BusinessSchema.methods.hasFeatureAccess = function(feature) {
  const planFeatures = {
    'A': ['basic_analysis'],
    'B': ['basic_analysis', 'rule_generation', 'chatgpt_llm'],
    'C': ['basic_analysis', 'rule_generation', 'chatgpt_llm', 'custom_rules', 'rule_merging', 'advanced_customization']
  };
  
  const availableFeatures = planFeatures[this.currentPlan] || [];
  return availableFeatures.includes(feature);
};

// Instance method to upgrade/downgrade plan
BusinessSchema.methods.changePlan = function(newPlan, options = {}) {
  const oldPlan = this.currentPlan;
  this.currentPlan = newPlan;
  
  // Reset plan-specific configurations
  if (newPlan === 'A') {
    this.planConfig.useCustomRulesOnly = false;
    this.planConfig.allowRuleGeneration = false;
  } else if (newPlan === 'B') {
    this.planConfig.useCustomRulesOnly = false;
    this.planConfig.allowRuleGeneration = true;
  } else if (newPlan === 'C') {
    this.planConfig.allowRuleGeneration = true;
    // Keep existing custom rules settings
  }
  
  // Log the change
  if (!this.metadata.planChangeHistory) {
    this.metadata.planChangeHistory = [];
  }
  this.metadata.planChangeHistory.push({
    from: oldPlan,
    to: newPlan,
    date: new Date(),
    reason: options.reason || 'Manual change'
  });
  
  return this.save();
};

// Static method to find businesses by plan
BusinessSchema.statics.findByPlan = function(plan) {
  return this.find({ currentPlan: plan, status: 'active' });
};

// Static method to get plan statistics
BusinessSchema.statics.getPlanStats = async function() {
  const stats = await this.aggregate([
    { $match: { status: 'active' } },
    {
      $group: {
        _id: '$currentPlan',
        count: { $sum: 1 },
        totalQueries: { $sum: '$usage.totalQueries' }
      }
    }
  ]);
  
  return stats.reduce((acc, stat) => {
    acc[stat._id] = {
      businesses: stat.count,
      totalQueries: stat.totalQueries
    };
    return acc;
  }, {});
};

// Indexes for better performance
// BusinessSchema.index({ email: 1 });
BusinessSchema.index({ currentPlan: 1, status: 1 });
// BusinessSchema.index({ 'apiCredentials.apiKey': 1 }, { sparse: true });
BusinessSchema.index({ status: 1, 'subscription.isActive': 1 });

module.exports = mongoose.model('Business', BusinessSchema);
