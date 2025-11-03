// models/ThinkingProcess.js - Integrated Chat and Astrology Service
const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const axios = require('axios');

// Individual substep schema
const SubstepSchema = new Schema({
  substepId: {
    type: String,
    required: true
  },
  title: {
    type: String,
    required: true
  },
  timestamp: {
    type: Date,
    required: true
  },
  duration: {
    type: Number, // milliseconds from process start
    required: true
  },
  level: {
    type: String,
    enum: ['info', 'success', 'warning', 'error'],
    default: 'info'
  },
  data: {
    type: Schema.Types.Mixed // Store any relevant data
  }
}, { _id: false });

// Individual thinking step schema
const ThinkingStepSchema = new Schema({
  stepId: {
    type: String,
    required: true,
    unique: true
  },
  stepType: {
    type: String,
    required: true,
    enum: [
      // Core process steps
      'process_started',
      'user_message_processing', 
      'semantic_search',
      'framework_search',
      'framework_selection',
      'framework_loading',
      'chart_data_fetch',
      'llm_processing',
      'detailed_response',
      'processed_response',
      'data_optimization',
      'timing_analysis',
      'process_completed',
      
      // Streaming-specific step types
      'stream_init',
      'stream_detailed_analysis',
      'stream_user_response',
      'stream_completion',
      'stream_error',
      
      // Session management
      'session_creation',
      'session_loading',
      
      // Additional processing steps
      'rule_extraction',
      'response_processing',
      'fallback_response',
      'detailed_analysis',
      
      // Error handling
      'error_handling',
      'validation_error',
      'api_error',
      'database_error',
      
      // Search and analysis
      'vector_search',
      'topic_determination',
      'confidence_analysis',
      
      // Chart and data processing
      'chart_validation',
      'data_compression',
      'storage_optimization',

      // Plan A specific steps
      'plan_a_init',
      
      // Plan B specific steps
      'plan_b_init',
      'plan_b_fallback',
      'plan_b_rules_processed',
      'plan_b_error',
      'plan_b_rule_needs_effect',
      'plan_b_gpt_analysis',
      
      // Plan C specific steps
      'plan_c_init',
      'plan_c_fallback',
      'plan_c_rules_processed',
      'plan_c_error',
      'plan_c_rule_selection',
      'plan_c_rule_needs_effect',
      'plan_c_custom_rule_unvalidated',
      'plan_c_custom_rule_created',
      'plan_c_framework_search',
      'plan_c_gpt_analysis',
      
      // Custom rules management
      'custom_rules_fetch',
      'custom_rules_loaded',
      
      // Generic steps for extensibility
      'custom_step',
      'debug_step',
      'info_step'
    ]
  },
  title: {
    type: String,
    required: true
  },
  timestamp: {
    type: Date,
    required: true
  },
  duration: {
    type: Number, // milliseconds from process start
    required: true
  },
  level: {
    type: String,
    enum: ['info', 'success', 'warning', 'error'],
    default: 'info'
  },
  data: {
    type: Schema.Types.Mixed // Store summary data
  },
  detailedData: {
    type: Schema.Types.Mixed // Store complete untruncated data
  },
  substeps: [SubstepSchema],
  metadata: {
    memoryUsage: {
      rss: Number,
      heapTotal: Number,
      heapUsed: Number,
      external: Number,
      arrayBuffers: Number
    },
    cpuTime: {
      user: Number,
      system: Number
    }
  }
}, { _id: false });

// Main thinking process schema
const ThinkingProcessSchema = new Schema({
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
  userQuery: {
    type: String,
    required: true
  },
  agentType: {
    type: String,
    enum: ['general', 'marriage', 'career', 'health', 'timing', 'wealth', 'education'],
    required: true
  },
  startTime: {
    type: Date,
    required: true
  },
  endTime: {
    type: Date
  },
  totalDuration: {
    type: Number // milliseconds
  },
  steps: [ThinkingStepSchema],
  finalResponse: {
    type: String
  },
  success: {
    type: Boolean,
    default: true
  },
  error: {
    type: String
  },
  status: {
    type: String,
    enum: ['in_progress', 'completed', 'failed'],
    default: 'in_progress'
  },
  metadata: {
    nodeVersion: String,
    platform: String,
    totalMemoryUsed: Number,
    totalSteps: Number,
    averageStepDuration: Number
  }
}, {
  timestamps: true
});

// Indexes for better performance
ThinkingProcessSchema.index({ sessionId: 1, messageId: 1 });
ThinkingProcessSchema.index({ agentType: 1, status: 1 });
ThinkingProcessSchema.index({ startTime: -1 });

// Pre-save middleware to calculate metadata
ThinkingProcessSchema.pre('save', function(next) {
  if (this.steps && this.steps.length > 0) {
    this.metadata.totalSteps = this.steps.length;
    
    const totalStepDuration = this.steps.reduce((sum, step) => sum + step.duration, 0);
    this.metadata.averageStepDuration = totalStepDuration / this.steps.length;
  }
  
  next();
});

// Instance method to get process summary
ThinkingProcessSchema.methods.getSummary = function() {
  const stepTypes = this.steps.reduce((acc, step) => {
    acc[step.stepType] = (acc[step.stepType] || 0) + 1;
    return acc;
  }, {});

  const levelCounts = this.steps.reduce((acc, step) => {
    acc[step.level] = (acc[step.level] || 0) + 1;
    return acc;
  }, {});

  return {
    id: this._id,
    messageId: this.messageId,
    agentType: this.agentType,
    userQuery: this.userQuery.substring(0, 100) + (this.userQuery.length > 100 ? '...' : ''),
    totalDuration: this.totalDuration,
    totalSteps: this.steps.length,
    success: this.success,
    status: this.status,
    stepTypes,
    levelCounts,
    createdAt: this.createdAt
  };
};

// Instance method to get step timeline
ThinkingProcessSchema.methods.getTimeline = function() {
  return this.steps.map(step => ({
    stepId: step.stepId,
    stepType: step.stepType,
    title: step.title,
    timestamp: step.timestamp,
    duration: step.duration,
    level: step.level,
    substepCount: step.substeps?.length || 0,
    hasData: Object.keys(step.data || {}).length > 0
  }));
};

// Static method to get thinking processes for a session
ThinkingProcessSchema.statics.getBySession = function(sessionId, limit = 10) {
  return this.find({ sessionId })
    .select('-steps.data -steps.metadata') // Exclude heavy data for list view
    .sort({ startTime: -1 })
    .limit(limit)
    .lean();
};

// Static method to get thinking process analytics
ThinkingProcessSchema.statics.getAnalytics = function(agentType = null, days = 30) {
  const match = {
    startTime: { $gte: new Date(Date.now() - days * 24 * 60 * 60 * 1000) }
  };
  
  if (agentType) {
    match.agentType = agentType;
  }

  return this.aggregate([
    { $match: match },
    {
      $group: {
        _id: '$agentType',
        totalProcesses: { $sum: 1 },
        averageDuration: { $avg: '$totalDuration' },
        successRate: { 
          $avg: { $cond: ['$success', 1, 0] } 
        },
        averageSteps: { $avg: '$metadata.totalSteps' }
      }
    }
  ]);
};

// Virtual for formatted duration
ThinkingProcessSchema.virtual('formattedDuration').get(function() {
  if (!this.totalDuration) return 'N/A';
  
  const seconds = Math.floor(this.totalDuration / 1000);
  const minutes = Math.floor(seconds / 60);
  
  if (minutes > 0) {
    return `${minutes}m ${seconds % 60}s`;
  }
  return `${seconds}s`;
});

// Virtual for success status
ThinkingProcessSchema.virtual('statusIcon').get(function() {
  const icons = {
    'in_progress': '⏳',
    'completed': this.success ? '✅' : '❌',
    'failed': '💥'
  };
  return icons[this.status] || '❓';
});

// Ensure virtuals are included in JSON output
ThinkingProcessSchema.set('toJSON', { virtuals: true });
ThinkingProcessSchema.set('toObject', { virtuals: true });

// Astrology Service Integration
const ASTRO_API_BASE = 'https://app.astroraag.com/api';

class AstrologyService {
  // Helper to get user location or default coordinates
  static async getUserLocation() {
    return { latitude: 28.6139, longitude: 77.2090 }; // Default to Delhi
  }

  // Birth Chart API
  static async getBirthChart(userId, language = 'english', token) {
    try {
      const response = await axios.post(`${ASTRO_API_BASE}/birth-chart`, {
        id: userId,
        language
      }, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      
      return response.status === 200 
        ? { success: true, data: response.data } 
        : { success: false, error: response.data.message };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Dasha Data API
  static async getDashaData(userId, language = 'english', token) {
    try {
      const response = await axios.post(`${ASTRO_API_BASE}/dasha-data`, {
        id: userId,
        language
      }, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      
      return response.status === 200
        ? { success: true, data: response.data }
        : { success: false, error: response.data };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Transit Data API
  static async getTransitData(userId, latitude, longitude, language = 'english', token) {
    try {
      const response = await axios.post(`${ASTRO_API_BASE}/transit-data`, {
        id: userId,
        latitude,
        longitude,
        language
      }, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      
      return response.data.status === 0 
        ? { success: true, data: response.data.data } 
        : { success: false, error: response.data.message };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Divisional Charts API
  static async getDivisionalChart(chartType, userId, language = 'english', token) {
    try {
      const response = await axios.post(`${ASTRO_API_BASE}/charts/${chartType}`, {
        id: userId,
        language
      }, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      
      return response.status === 200 
        ? { success: true, data: response.data } 
        : { success: false, error: response.data };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Panchang Data API
  static async getPanchangData(latitude, longitude, language = 'english', token) {
    try {
      const response = await axios.post(`${ASTRO_API_BASE}/panchang-data`, {
        latitude,
        longitude,
        language
      }, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      
      return response.data.status === 0 
        ? { success: true, data: response.data.data } 
        : { success: false, error: response.data.message };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}

// Simple Chat Service integrated with Astrology
class ChatService {
  constructor() {
    this.astrologyService = AstrologyService;
  }

  // Process user message with astrology context
  static async processMessage(userMessage, userId, agentType = 'general', astroToken) {
    const startTime = Date.now();
    
    // Create thinking process entry
    const thinkingProcess = new ThinkingProcess({
      sessionId: new mongoose.Types.ObjectId(),
      messageId: `msg_${Date.now()}`,
      userQuery: userMessage,
      agentType,
      startTime: new Date()
    });

    try {
      // Step 1: Fetch astrology data based on agent type
      await thinkingProcess.addStep('chart_data_fetch', 'Fetching astrological data', {
        agentType,
        userId
      });

      const astrologyData = await ChatService.fetchRelevantAstrologyData(userId, agentType, astroToken);
      
      // Step 2: Process the message with astrology context
      await thinkingProcess.addStep('llm_processing', 'Processing message with astrological context', {
        dataFetched: Object.keys(astrologyData).length
      });

      const response = await ChatService.generateResponse(userMessage, astrologyData, agentType);

      // Step 3: Complete process
      await thinkingProcess.addStep('process_completed', 'Response generated successfully', {
        responseLength: response.length
      });

      thinkingProcess.finalResponse = response;
      thinkingProcess.status = 'completed';
      thinkingProcess.endTime = new Date();
      thinkingProcess.totalDuration = Date.now() - startTime;

      await thinkingProcess.save();

      return {
        success: true,
        response,
        thinkingProcessId: thinkingProcess._id,
        astrologyData
      };

    } catch (error) {
      thinkingProcess.error = error.message;
      thinkingProcess.status = 'failed';
      thinkingProcess.success = false;
      await thinkingProcess.save();

      return {
        success: false,
        error: error.message,
        thinkingProcessId: thinkingProcess._id
      };
    }
  }

  // Fetch relevant astrology data based on agent type
  static async fetchRelevantAstrologyData(userId, agentType, token) {
    const location = await AstrologyService.getUserLocation();
    const data = {};

    try {
      // Always fetch birth chart
      const birthChart = await AstrologyService.getBirthChart(userId, 'english', token);
      if (birthChart.success) {
        data.birthChart = birthChart.data;
      }

      // Agent-specific data
      switch (agentType) {
        case 'marriage':
        case 'career':
        case 'health':
          // Fetch Navamsa for relationships
          if (agentType === 'marriage') {
            const navamsa = await AstrologyService.getDivisionalChart('d9', userId, 'english', token);
            if (navamsa.success) data.navamsa = navamsa.data;
          }
          break;

        case 'timing':
          // Fetch dasha and transit data
          const dasha = await AstrologyService.getDashaData(userId, 'english', token);
          if (dasha.success) data.dasha = dasha.data;

          const transit = await AstrologyService.getTransitData(userId, location.latitude, location.longitude, 'english', token);
          if (transit.success) data.transit = transit.data;
          break;

        case 'general':
        default:
          // Fetch comprehensive data
          const dashaData = await AstrologyService.getDashaData(userId, 'english', token);
          if (dashaData.success) data.dasha = dashaData.data;

          const panchang = await AstrologyService.getPanchangData(location.latitude, location.longitude, 'english', token);
          if (panchang.success) data.panchang = panchang.data;
          break;
      }

      return data;
    } catch (error) {
      console.error('Error fetching astrology data:', error);
      return data;
    }
  }

  // Generate response based on astrology data and user message
  static async generateResponse(userMessage, astrologyData, agentType) {
    // Simple response generation logic
    const responses = {
      general: "Based on your birth chart analysis, here's what I can tell you about your query.",
      marriage: "Looking at your 7th house and Venus placement, here are insights about your relationships.",
      career: "Analyzing your 10th house and Mercury position, I can provide career guidance.",
      health: "Based on your 6th house and overall planetary health, here's my assessment.",
      timing: "According to your current dasha period and transits, here's the timing guidance."
    };

    let baseResponse = responses[agentType] || responses.general;

    // Add astrology data context
    if (astrologyData.birthChart) {
      baseResponse += ` Your ascendant sign shows important characteristics.`;
    }

    if (astrologyData.dasha) {
      baseResponse += ` Your current planetary period suggests specific influences.`;
    }

    if (astrologyData.transit) {
      baseResponse += ` Current planetary transits are affecting your life in meaningful ways.`;
    }

    // Add specific response to user query
    baseResponse += `\n\nRegarding your question: "${userMessage}", I recommend considering the astrological factors mentioned above.`;

    return baseResponse;
  }

  // Stream processing for real-time responses
  static async* processMessageStream(userMessage, userId, agentType = 'general', astroToken) {
    const startTime = Date.now();
    
    yield { type: 'thinking', content: 'Starting astrological analysis...' };
    
    try {
      // Fetch astrology data
      yield { type: 'thinking', content: 'Fetching your birth chart data...' };
      const astrologyData = await ChatService.fetchRelevantAstrologyData(userId, agentType, astroToken);
      
      yield { type: 'thinking', content: 'Analyzing planetary positions...' };
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate processing
      
      yield { type: 'thinking', content: 'Generating personalized response...' };
      const response = await ChatService.generateResponse(userMessage, astrologyData, agentType);
      
      // Stream the response word by word
      const words = response.split(' ');
      for (let i = 0; i < words.length; i++) {
        yield { 
          type: 'content', 
          content: words.slice(0, i + 1).join(' '),
          isComplete: i === words.length - 1
        };
        await new Promise(resolve => setTimeout(resolve, 50)); // Delay between words
      }
      
      yield { 
        type: 'complete', 
        content: response,
        astrologyData,
        processingTime: Date.now() - startTime
      };
      
    } catch (error) {
      yield { type: 'error', content: `Error: ${error.message}` };
    }
  }
}

// Add method to ThinkingProcess for adding steps
ThinkingProcessSchema.methods.addStep = function(stepType, title, data = {}) {
  const step = {
    stepId: `step_${this.steps.length + 1}_${Date.now()}`,
    stepType,
    title,
    timestamp: new Date(),
    duration: Date.now() - this.startTime.getTime(),
    data
  };
  
  this.steps.push(step);
  return this.save();
};

// Export both the model and services
const ThinkingProcess = mongoose.model('ThinkingProcess', ThinkingProcessSchema);
ThinkingProcess.AstrologyService = AstrologyService;
ThinkingProcess.ChatService = ChatService;

module.exports = ThinkingProcess;