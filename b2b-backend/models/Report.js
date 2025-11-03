const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const ReportSchema = new Schema({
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
  reportContent: {
    type: Schema.Types.Mixed,
    required: true
  },
  chartData: {
    type: Schema.Types.Mixed,
    default: null
  },
  metadata: {
    reportId: String,
    reportType: String,
    confidence: String,
    frameworkUsed: String,
    rulesAppliedCount: Number,
    chartDataUsed: Number,
    hasChartData: Boolean,
    generatedAt: Date
  },
  // Store the parameters used to generate the report for regeneration
  generationParams: {
    userQuestion: String,
    userProfile: Schema.Types.Mixed,
    agentType: String,
    agentResponse: String,
    framework: Schema.Types.Mixed,
    userChart: Schema.Types.Mixed,
    rulesApplied: [Schema.Types.Mixed],
    confidence: String,
    additionalChartData: Schema.Types.Mixed,
    astroId: String,
    latitude: Number,
    longitude: Number
  },
  status: {
    type: String,
    enum: ['active', 'archived', 'deleted'],
    default: 'active'
  }
}, {
  timestamps: true
});

// Indexes for better performance
ReportSchema.index({ userId: 1, createdAt: -1 });
ReportSchema.index({ sessionId: 1, status: 1 });

module.exports = mongoose.model('Report', ReportSchema);
