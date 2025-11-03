const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const AstrologySourceSchema = new Schema({
  title: {
    type: String,
    required: true
  },
  sourceType: {
    type: String,
    enum: ['book', 'manuscript', 'consultation_notes', 'traditional_text' ,'article','other'],
    required: true
  },
  rawText: {
    type: String,
    required: true // Raw text from which rules/frameworks might be derived
  },
  confidenceLevel: {
    type: Number,
    min: 0,
    max: 1,
    default: 0.7
  },
  extractionNotes: {
    type: String
  },
  processingDate: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('AstrologySource', AstrologySourceSchema);