const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const AstrologyRuleSchema = new Schema({
  ruleId: {
    type: String,
    // Consider making this unique and auto-generated or a more structured ID
    // required: false, // If auto-generated or optional
    index: true
  },
  category: { // e.g., "Marriage Timing", "Career Strength", "Health Indicators"
    type: String,
    required: true,
    index: true
  },
  subCategory: { // e.g., "Early Marriage", "Job Change", "Specific Ailment"
    type: String,
    required: false,
    index: true
  },
  // Core Astrological Factors
  chartsConsidered: { // Specifies which charts are primary for this rule's evaluation
    type: [String], // e.g., ["D-1", "D-9", "Chandra Kundali", "Karaka Chart"]
    default: ["D-1"] // Default to Rasi chart if not specified
  },
  housesInvolved: { // Key houses central to the rule's condition
    type: [String], // e.g., ["7th House", "Lagna", "Upapada Lagna"]
    default: []
  },
  planetsInvolved: { // Key planets (general)
    type: [String], // e.g., ["Venus", "Jupiter", "Saturn", "7th Lord", "Darakaraka"]
    default: []
  },
  karakasInvolved: { // Specific significators if distinct from general planets.
    type: [String], // e.g. ["Atmakaraka", "Putrakaraka", " spécifique Karakas for an event"]
    default: []
  },
  yogasInvolved: { // Specific planetary combinations (Yogas) that are part of or trigger the rule
    type: [String], // e.g., ["Gajakesari Yoga", "Manglik Dosha", "Kalasarpa Yoga affecting 7th"]
    default: []
  },
  // Dynamic/Timing Factors Context
  dashaContext: { // Describes how Dasha systems are relevant to this rule
    type: [String], // e.g., ["Vimshottari Dasha of 7th Lord", "Antardasha of Venus in Jupiter Mahadasha", "Yogini Dasha of Mangala activating marriage"]
    default: []
  },
  transitContext: { // Describes how planetary transits (Gochar) are relevant
    type: [String], // e.g., ["Jupiter transit over 7th House", "Saturn transit over natal Moon", "Double transit of Jupiter and Saturn on 7th Lord/House"]
    default: []
  },
  // Condition & Effect
  conditionDescription: { // Natural language description of the rule's conditions
    type: String,
    required: true
  },
  structuredCondition: { // Optional: For more complex, machine-parseable conditions
    type: Schema.Types.Mixed // Could be an object representing a query or logical structure
  },
  effectDescription: { // Natural language description of the rule's outcome/effect
    type: String,
    required: true
  },
  probabilityOrStrength: { // Indicates the likelihood or intensity of the effect
    type: String, // e.g., "High", "Medium", "Low", "Certain", "Contributory"
    default: "Medium"
  },
  // Meta & Management
  relatedQuestions: { // User questions this rule might help answer
    type: [String],
    default: []
  },
  tags: { // Keywords for searching and categorization
    type: [String],
    default: [],
    index: true
  },
  sourceRef: {
    type: Schema.Types.ObjectId,
    ref: 'AstrologySource',
    required: true
  },
  validationMetrics: { // For tracking rule performance if used in predictive models
    accuracy: Number,
    casesApplied: Number,
    notes: String
  },
  // Custom rule support for Plan C
  metadata: {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: false
    },
    isCustomRule: {
      type: Boolean,
      default: false
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false
    },
    validated: {
      type: Boolean,
      default: false
    },
    validationReport: {
      type: String,
      required: false
    },
    validatedAt: {
      type: Date,
      required: false
    },
    effectGenerated: {
      type: Boolean,
      default: false
    },
    generatedAt: {
      type: Date,
      required: false
    },
    originalEffect: {
      type: String,
      required: false
    }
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

// Pre-save hook to update the updatedAt timestamp
AstrologyRuleSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('AstrologyRule', AstrologyRuleSchema);