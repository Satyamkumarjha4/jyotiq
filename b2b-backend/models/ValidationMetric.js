const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const ValidationMetricSchema = new Schema({
  kundaliId: {
    type: Schema.Types.ObjectId,
    ref: 'Kundali',
    required: true
  },
  category: {
    type: String,
    required: true
  },
  predictedStartDate: {
    type: Date,
    required: true
  },
  predictedEndDate: {
    type: Date,
    required: true
  },
  actualDate: {
    type: Date,
    required: true
  },
  isCorrect: {
    type: Boolean,
    required: true
  },
  temporalAccuracy: {
    type: Number,
    required: true,
    min: 0,
    max: 1
  },
  deviationInDays: {
    type: Number,
    required: true,
    min: 0
  },
  ruleIds: [{
    type: Schema.Types.ObjectId,
    ref: 'AstrologyRule'
  }],
  validatedAt: {
    type: Date,
    default: Date.now
  }
});

// Add indexes for efficient queries
ValidationMetricSchema.index({ category: 1 });
ValidationMetricSchema.index({ validatedAt: 1 });
ValidationMetricSchema.index({ isCorrect: 1 });

module.exports = mongoose.model('ValidationMetric', ValidationMetricSchema);