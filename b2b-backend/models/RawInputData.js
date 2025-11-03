const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const RawInputDataSchema = new Schema({
  content: {
    type: String,
    required: true
  },
  processedStatus: {
    type: String,
    enum: ['pending', 'processing', 'processed', 'failed'],
    default: 'pending'
  },
  processingNotes: {
    type: String
  },
  extractedRules: [{
    type: Schema.Types.ObjectId,
    ref: 'AstrologyRule'
  }],
  extractedFrameworks: [{
    type: Schema.Types.ObjectId,
    ref: 'AnalysisFramework'
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  processedAt: {
    type: Date
  }
});

module.exports = mongoose.model('RawInputData', RawInputDataSchema);