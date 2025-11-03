const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Dasha Period Schema for tracking planetary time periods
 */
const DashaPeriodSchema = new Schema({
  dashaSystem: {
    type: String,
    enum: ['Vimshottari', 'Yogini', 'Chara', 'Kalachakra', 'Ashtottari', 'Shodasottari', 'Dwisaptati'],
    default: 'Vimshottari'
  },
  // Mahadasha (major period)
  mahadasha: {
    planet: String,
    startDate: Date,
    endDate: Date
  },
  // Antardasha (sub-period)
  antardasha: {
    planet: String,
    startDate: Date,
    endDate: Date
  },
  // Pratyantar (sub-sub-period)
  pratyantar: {
    planet: String,
    startDate: Date,
    endDate: Date
  },
  // Sookshma (sub-sub-sub-period)
  sookshma: {
    planet: String,
    startDate: Date,
    endDate: Date
  }
});

/**
 * Yoga Schema for planetary combinations
 */
const YogaSchema = new Schema({
  name: {
    type: String,
    required: true
  },
  category: {
    type: String
  },
  description: {
    type: String
  },
  planets: {
    type: [String]
  },
  houses: {
    type: [String]
  },
  strength: {
    type: Number,
    min: 0,
    max: 1,
    default: 0.5
  },
  effect: {
    type: String
  }
});

/**
 * House Schema for house/bhava details
 */
const HouseSchema = new Schema({
  number: {
    type: Number,
    required: true,
    min: 1,
    max: 12
  },
  sign: {
    type: String,
    required: true
  },
  signLord: {
    type: String
  },
  planets: {
    type: [{
      name: String,
      degrees: Number,
      isRetrograde: Boolean,
      isCombust: Boolean,
      nakshatra: String,
      nakshatraPada: Number,
      aspectingPlanets: [String]
    }],
    default: []
  },
  ashtakvargaPoints: {
    type: Number,
    min: 0,
    max: 56
  }
});

/**
 * Chart Schema for different divisional charts
 */
const ChartSchema = new Schema({
  chartType: {
    type: String,
    required: true,
    enum: [
      'D1', 'D2', 'D3', 'D4', 'D7', 'D9', 'D10', 'D12', 'D16', 'D20', 'D24', 'D27', 'D30', 'D40', 'D45', 'D60',
      'Chandra Kundali', 'Navamsa', 'Dasamsa', 'Dwadasamsa'
    ]
  },
  ascendant: {
    sign: String,
    degree: Number,
    nakshatra: String,
    pada: Number
  },
  houses: {
    type: [HouseSchema],
    default: []
  }
});

/**
 * Enhanced Kundali Schema for birth chart data
 */
const KundaliSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  name: {
    type: String
  },
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other']
  },
  birthDetails: {
    dateOfBirth: {
      type: Date,
      required: true
    },
    timeOfBirth: {
      type: String,
      required: true
    },
    isTimeAccurate: {
      type: Boolean,
      default: true
    },
    placeOfBirth: {
      name: {
        type: String,
        required: true
      },
      latitude: {
        type: Number,
        required: true
      },
      longitude: {
        type: Number,
        required: true
      },
      timezone: String
    }
  },
  ayanamsha: {
    type: String,
    enum: ['Lahiri', 'Raman', 'KP', 'Chitrapaksha', 'Fagan/Bradley'],
    default: 'Lahiri'
  },
  // All divisional charts
  charts: {
    type: [ChartSchema],
    default: []
  },
  // Special Lagnas
  specialLagnas: {
    type: {
      arudhaLagna: {
        sign: String,
        house: Number
      },
      upapadaLagna: {
        sign: String,
        house: Number
      },
      hourLagna: {
        sign: String,
        house: Number
      },
      ghatiLagna: {
        sign: String,
        house: Number
      },
      bhavaLagna: {
        sign: String,
        house: Number
      },
      shriLagna: {
        sign: String,
        house: Number
      },
      induLagna: {
        sign: String,
        house: Number
      }
    },
    default: {}
  },
  // Dasha periods
  dashaPeriods: {
    type: [DashaPeriodSchema],
    default: []
  },
  // Yogas present in chart
  yogas: {
    type: [YogaSchema],
    default: []
  },
  // Ashtakvarga data
  ashtakvarga: {
    type: {
      sarvashtakvarga: {
        type: Map,
        of: Number
      },
      planetaryAshtakvarga: {
        type: Map,
        of: Map
      }
    },
    default: {}
  },
  // Nakshatras of planets
  nakshatras: {
    type: [{
      planet: String,
      nakshatra: String,
      pada: Number,
      lord: String,
      degreeInNakshatra: Number
    }],
    default: []
  },
  // Compatibility data for relationships
  compatibility: {
    type: {
      manglikStatus: {
        isManglik: Boolean,
        intensity: String, // Mild, Moderate, Strong
        remedies: [String]
      },
      ashtkootPoints: {
        total: Number,
        varna: Number,
        vashya: Number,
        tara: Number,
        yoni: Number,
        graha: Number,
        gana: Number,
        bhakoot: Number,
        nadi: Number
      },
      dosha: {
        hasNadiDosha: Boolean,
        hasBhakootDosha: Boolean,
        hasGanaDosha: Boolean
      }
    },
    default: {}
  },
  // Chart strengths
  strengths: {
    type: {
      shadbala: {
        sun: Number,
        moon: Number,
        mars: Number,
        mercury: Number,
        jupiter: Number,
        venus: Number,
        saturn: Number
      },
      bhavabala: {
        type: Map,
        of: Number
      },
      functionalBenefics: [String],
      functionalMalefics: [String]
    },
    default: {}
  },
  // Special points and sensitive points
  specialPoints: {
    type: {
      gulikaPart: {
        sign: String,
        degree: Number
      },
      mandiPoint: {
        sign: String,
        degree: Number
      },
      yamaghantaka: {
        sign: String,
        degree: Number
      },
      partOfFortune: {
        sign: String,
        degree: Number
      },
      bhrguBindu: {
        sign: String,
        degree: Number
      }
    },
    default: {}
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

// Add indexes for efficient querying
KundaliSchema.index({ userId: 1 });
KundaliSchema.index({ 'birthDetails.dateOfBirth': 1 });
KundaliSchema.index({ 'charts.chartType': 1 });
KundaliSchema.index({ 'yogas.name': 1 });
KundaliSchema.index({ 'dashaPeriods.mahadasha.planet': 1 });
KundaliSchema.index({ 'nakshatras.nakshatra': 1 });

module.exports = mongoose.model('Kundali', KundaliSchema);