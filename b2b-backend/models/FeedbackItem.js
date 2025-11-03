const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const FeedbackItemSchema = new Schema({
  predictionId: {
    type: String,
    required: true
  },
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isAccurate: {
    type: Boolean,
    required: true
  },
  comment: {
    type: String,
    default: ''
  },
  ruleIds: [{
    type: Schema.Types.ObjectId,
    ref: 'AstrologyRule'
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Add indexes for efficient queries
FeedbackItemSchema.index({ predictionId: 1 });
FeedbackItemSchema.index({ userId: 1 });
FeedbackItemSchema.index({ isAccurate: 1 });
FeedbackItemSchema.index({ createdAt: 1 });

module.exports = mongoose.model('FeedbackItem', FeedbackItemSchema);