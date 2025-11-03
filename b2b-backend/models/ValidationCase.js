
/**
 * Schema for a validation case
 * Represents a test case (usually a person) with known life events
 */
const KnownEventSchema = new Schema({
  category: {
    type: String,
    required: true
  },
  subcategory: {
    type: String
  },
  actualDate: {
    type: Date,
    required: true
  },
  details: {
    type: String
  }
});

const ValidationCaseSchema = new Schema({
  datasetId: {
    type: Schema.Types.ObjectId,
    ref: 'ValidationDataset',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  kundaliId: {
    type: Schema.Types.ObjectId,
    ref: 'Kundali',
    required: true
  },
  knownEvents: [KnownEventSchema],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Add indexes for efficient queries
ValidationCaseSchema.index({ datasetId: 1 });
ValidationCaseSchema.index({ kundaliId: 1 });

const ValidationCase = mongoose.model('ValidationCase', ValidationCaseSchema);

module.exports = ValidationCase;