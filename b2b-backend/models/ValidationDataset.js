
// ValidationDataset.js
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Schema for validation dataset
 * Collection of validation cases used for benchmarking
 */
const ValidationDatasetSchema = new Schema({
  name: {
    type: String,
    required: true
  },
  description: {
    type: String
  },
  cases: [{
    type: Schema.Types.ObjectId,
    ref: 'ValidationCase'
  }],
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  lastValidated: {
    type: Date
  },
  validationResults: {
    totalCases: Number,
    correctPredictions: Number,
    overallAccuracy: Number,
    details: [Schema.Types.Mixed]
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Add indexes for efficient queries
ValidationDatasetSchema.index({ name: 1 });
ValidationDatasetSchema.index({ createdBy: 1 });
ValidationDatasetSchema.index({ isPublic: 1 });

const ValidationDataset = mongoose.model('ValidationDataset', ValidationDatasetSchema);
module.exports = ValidationDataset;