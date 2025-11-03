const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// Sub-schema for individual steps within an analysis framework
const AnalysisStepSchema = new Schema({
  stepNumber: {
    type: Number,
    required: true
  },
  stepTitle: { // A concise title for the step
    type: String,
    required: true
  },
  description: { // Detailed explanation of what to do in this step
    type: String,
    required: true
  },
  // Astrological elements to focus on in this step
  chartsToExamine: {
    type: [String], // e.g., ["D-1", "D-9", "D-7 for progeny", "Ashtakvarga Chart"]
    default: ["D-1"]
  },
  housesToExamine: {
    type: [String], // e.g., ["7th House", "8th House for longevity of marriage", "UL"]
    default: []
  },
  planetsToExamine: { // General planets and specific lords/karakas
    type: [String], // e.g., ["Venus", "Jupiter", "7th Lord from Lagna", "7th Lord from Moon", "Darakaraka"]
    default: []
  },
  yogasToCheck: { // Specific Yogas to look for or evaluate
    type: [String], // e.g., ["Relevant Marriage Yogas", "Doshas affecting marriage", "Viparita Raja Yoga"]
    default: []
  },
  aspectsToConsider: { // Types of aspects or specific aspects to note
    type: [String], // e.g., ["Jupiter's aspect on 7th House", "Saturn's aspect on Venus", "Graha Drishti", "Rasi Drishti"]
    default: []
  },
  dashaAnalysisPoints: { // Guidance on Dasha analysis for this step
    type: [String], // e.g., ["Identify current Vimshottari Dasha/Antardasha", "Check for activation of 7th House/Lord by Dasha lords", "Correlate with Yogini Dasha periods"]
    default: []
  },
  transitAnalysisPoints: { // Guidance on Transit analysis for this step
    type: [String], // e.g., ["Analyze Jupiter's transit over natal significators", "Assess Saturn's double transit effect", "Check Rahu/Ketu transits over key axes"]
    default: []
  },
  ashtakvargaConsiderations: { // How to use Ashtakvarga in this step
    type: [String], // e.g., ["Check Sarvashtakvarga of 7th House > 28", "Bhinna Ashtakvarga of Jupiter in relation to marriage houses"]
    default: []
  },
  compatibilityChecks: { // If relevant, what compatibility techniques to apply
    type: [String], // e.g., ["Guna Milan (Ashtakoota)", "Mangal Dosha Matching", "Bhakoot and Nadi analysis"]
    default: []
  },
  additionalTechniquesToApply: { // Other specific methods or considerations
    type: [String], // e.g., ["Upapada Lagna analysis", "Arudha Lagna of 7th", "Tithi Pravesha if yearly timing"]
    default: []
  },
  // Expected outputs or interpretations from this step
  keyIndicatorsToNote: { // Specific positive/negative indicators to look for
    type: [String],
    default: []
  },
  potentialInterpretations: { // Possible conclusions or next steps based on findings
    type: [String],
    default: []
  },
  rulesToApplyRef: {
    type: [{
      type: Schema.Types.ObjectId,
      ref: 'AstrologyRule'
    }],
    default: []
  }
}, { _id: false }); // _id is false as this is a sub-document, unless explicit IDs are needed for steps.

const AnalysisFrameworkSchema = new Schema({
  title: { // e.g., "Comprehensive Marriage Timing Analysis", "Career Peak Prediction Framework"
    type: String,
    required: true,
    unique: true
  },
  category: { // Matches categories in AstrologyRuleSchema for consistency
    type: String,
    required: true,
    index: true
  },
  description: { // A brief overview of what this framework aims to achieve
    type: String,
    required: true
  },
  mainQuestionAddressed: { // The primary question this framework is designed to answer
    type: String,
    required: true
  },
  keyAstrologicalFactorsSummary: { // High-level list of factors this framework emphasizes
    type: [String], // e.g., ["7th House", "Venus", "Jupiter", "Saturn Transits", "Vimshottari Dasha"]
    default: []
  },
  analysisSteps: {
    type: [AnalysisStepSchema],
    default: []
  },
  // Meta & Management
  tags: {
    type: [String],
    default: [],
    index: true
  },
  sourceRef: { // If the framework itself is derived from a specific text or authority
    type: Schema.Types.ObjectId,
    ref: 'AstrologySource',
    required: false // A framework might be a composite of many sources or experience
  },
  complexityLevel: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    default: 'Intermediate'
  },
  // Plan C Rule Configuration (exclusive to Plan C users)
  ruleConfiguration: {
    mode: {
      type: String,
      enum: ['custom', 'system', 'hybrid'],
      default: 'hybrid'
    },
    prioritizeCustom: {
      type: Boolean,
      default: true
    },
    fallbackToSystem: {
      type: Boolean,
      default: true
    },
    autoGenerate: {
      type: Boolean,
      default: false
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
AnalysisFrameworkSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('AnalysisFramework', AnalysisFrameworkSchema);