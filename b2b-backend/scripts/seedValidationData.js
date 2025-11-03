// This is a utility script to seed the database with validation data for testing
const mongoose = require('mongoose');
const { 
  ValidationDataset, 
  ValidationCase, 
  Kundali, 
  AstrologyRule, 
  ValidationMetric 
} = require('../models');
const config = require('../config');

// Connect to MongoDB
mongoose.connect(config.mongoUri, {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

// Famous person data with known events
const famousPersonData = [
  {
    name: 'Mahatma Gandhi',
    birthDetails: {
      dateOfBirth: new Date('1869-10-02T12:10:00'),
      placeOfBirth: {
        name: 'Porbandar, India',
        latitude: 21.6417,
        longitude: 69.6293
      }
    },
    knownEvents: [
      {
        category: 'Marriage',
        subcategory: 'Marriage Date',
        actualDate: new Date('1883-05-01'),
        details: 'Marriage to Kasturba Gandhi'
      },
      {
        category: 'Career',
        subcategory: 'Major Achievement',
        actualDate: new Date('1930-03-12'),
        details: 'Salt March protest against British rule'
      }
    ]
  },
  {
    name: 'Indira Gandhi',
    birthDetails: {
      dateOfBirth: new Date('1917-11-19T23:11:00'),
      placeOfBirth: {
        name: 'Allahabad, India',
        latitude: 25.4358,
        longitude: 81.8463
      }
    },
    knownEvents: [
      {
        category: 'Career',
        subcategory: 'Position',
        actualDate: new Date('1966-01-24'),
        details: 'Became Prime Minister of India'
      },
      {
        category: 'Health',
        subcategory: 'Death',
        actualDate: new Date('1984-10-31'),
        details: 'Assassination'
      }
    ]
  },
  {
    name: 'A. P. J. Abdul Kalam',
    birthDetails: {
      dateOfBirth: new Date('1931-10-15T01:30:00'),
      placeOfBirth: {
        name: 'Rameswaram, India',
        latitude: 9.2876,
        longitude: 79.3129
      }
    },
    knownEvents: [
      {
        category: 'Career',
        subcategory: 'Position',
        actualDate: new Date('2002-07-25'),
        details: 'Became President of India'
      },
      {
        category: 'Career',
        subcategory: 'Achievement',
        actualDate: new Date('1998-05-11'),
        details: 'Led Pokhran-II nuclear tests'
      }
    ]
  },
  {
    name: 'Sachin Tendulkar',
    birthDetails: {
      dateOfBirth: new Date('1973-04-24T07:15:00'),
      placeOfBirth: {
        name: 'Mumbai, India',
        latitude: 19.0760,
        longitude: 72.8777
      }
    },
    knownEvents: [
      {
        category: 'Career',
        subcategory: 'Debut',
        actualDate: new Date('1989-11-15'),
        details: 'International Cricket Debut'
      },
      {
        category: 'Marriage',
        subcategory: 'Marriage Date',
        actualDate: new Date('1995-05-24'),
        details: 'Marriage to Anjali Tendulkar'
      }
    ]
  },
  {
    name: 'Amitabh Bachchan',
    birthDetails: {
      dateOfBirth: new Date('1942-10-11T16:05:00'),
      placeOfBirth: {
        name: 'Allahabad, India',
        latitude: 25.4358,
        longitude: 81.8463
      }
    },
    knownEvents: [
      {
        category: 'Career',
        subcategory: 'Breakthrough',
        actualDate: new Date('1973-05-11'),
        details: 'Breakthrough film Zanjeer'
      },
      {
        category: 'Health',
        subcategory: 'Major Illness',
        actualDate: new Date('1982-07-26'),
        details: 'Near-fatal injury on set of Coolie'
      },
      {
        category: 'Marriage',
        subcategory: 'Marriage Date',
        actualDate: new Date('1973-06-03'),
        details: 'Marriage to Jaya Bhaduri'
      }
    ]
  }
];

// Seed the database with validation dataset and cases
const seedDatabase = async () => {
  try {
    console.log('Creating validation dataset...');
    
    // Create validation dataset
    const dataset = new ValidationDataset({
      name: 'Famous Indian Personalities',
      description: 'Collection of birth charts and known life events for famous Indian personalities',
      isPublic: true,
      createdAt: new Date(),
      updatedAt: new Date()
    });
    
    await dataset.save();
    console.log(`Created dataset: ${dataset.name} (${dataset._id})`);
    
    // Create Kundali and validation cases for each person
    for (const person of famousPersonData) {
      console.log(`Processing data for ${person.name}...`);
      
      // Create Kundali (birth chart)
      const kundali = new Kundali({
        birthDetails: person.birthDetails,
        createdAt: new Date()
      });
      
      await kundali.save();
      console.log(`Created Kundali for ${person.name} (${kundali._id})`);
      
      // Create validation case
      const validationCase = new ValidationCase({
        datasetId: dataset._id,
        name: person.name,
        kundaliId: kundali._id,
        knownEvents: person.knownEvents,
        createdAt: new Date()
      });
      
      await validationCase.save();
      console.log(`Created validation case for ${person.name} (${validationCase._id})`);
      
      // Add case to dataset
      await ValidationDataset.findByIdAndUpdate(
        dataset._id,
        { $push: { cases: validationCase._id } }
      );
    }
    
    console.log('Database seeding completed successfully!');
    
  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    mongoose.disconnect();
    console.log('Database connection closed');
  }
};

// Generate sample validation metrics
const generateSampleValidationMetrics = async () => {
  try {
    console.log('Generating sample validation metrics...');
    
    // Get all validation cases
    const cases = await ValidationCase.find().populate('kundaliId');
    
    // Get some sample rules for each category
    const rules = {
      Marriage: await AstrologyRule.find({ category: 'Marriage' }).limit(5),
      Career: await AstrologyRule.find({ category: 'Career' }).limit(5),
      Health: await AstrologyRule.find({ category: 'Health' }).limit(5),
      Finance: await AstrologyRule.find({ category: 'Finance' }).limit(5),
      Education: await AstrologyRule.find({ category: 'Education' }).limit(5)
    };
    
    // Generate validation metrics for each case and event
    let metricsCount = 0;
    
    for (const validationCase of cases) {
      for (const event of validationCase.knownEvents) {
        // Skip if no rules for this category
        if (!rules[event.category] || rules[event.category].length === 0) {
          console.log(`Skipping ${event.category} event for ${validationCase.name} - no rules available`);
          continue;
        }
        
        // Generate a random date range around the actual date
        const actualDate = new Date(event.actualDate);
        const randomOffset = Math.floor(Math.random() * 180) - 90; // -90 to +90 days
        
        const predictedStartDate = new Date(actualDate);
        predictedStartDate.setDate(predictedStartDate.getDate() - Math.abs(randomOffset) - 30);
        
        const predictedEndDate = new Date(actualDate);
        predictedEndDate.setDate(predictedEndDate.getDate() + Math.abs(randomOffset) + 30);
        
        // Determine if prediction is correct (actual date falls within predicted range)
        const isCorrect = actualDate >= predictedStartDate && actualDate <= predictedEndDate;
        
        // Calculate temporal accuracy
        let temporalAccuracy = 0;
        let deviationInDays = 0;
        
        if (isCorrect) {
          // If prediction is correct, accuracy is based on how tight the prediction window was
          const rangeInDays = (predictedEndDate - predictedStartDate) / (1000 * 60 * 60 * 24);
          temporalAccuracy = Math.max(0, 1 - (rangeInDays / 365)); // Normalize against 1 year
        } else {
          // If prediction is incorrect, calculate how far off it was
          if (actualDate < predictedStartDate) {
            deviationInDays = (predictedStartDate - actualDate) / (1000 * 60 * 60 * 24);
          } else {
            deviationInDays = (actualDate - predictedEndDate) / (1000 * 60 * 60 * 24);
          }
          // Temporal accuracy decays with distance from prediction window
          temporalAccuracy = Math.max(0, 1 - (deviationInDays / 365));
        }
        
        // Get random rules for this category
        const categoryRules = rules[event.category];
        const usedRules = [];
        
        // Select 2-3 random rules
        const numRules = Math.floor(Math.random() * 2) + 2; // 2-3 rules
        for (let i = 0; i < numRules && i < categoryRules.length; i++) {
          usedRules.push(categoryRules[i]._id);
        }
        
        // Create validation metric
        const validationMetric = new ValidationMetric({
          kundaliId: validationCase.kundaliId._id,
          category: event.category,
          predictedStartDate,
          predictedEndDate,
          actualDate,
          isCorrect,
          temporalAccuracy,
          deviationInDays,
          ruleIds: usedRules,
          validatedAt: new Date()
        });
        
        await validationMetric.save();
        metricsCount++;
        
        console.log(`Created validation metric for ${validationCase.name}'s ${event.category} event`);
      }
    }
    
    console.log(`Generated ${metricsCount} validation metrics`);
    
  } catch (error) {
    console.error('Error generating sample validation metrics:', error);
  } finally {
    mongoose.disconnect();
    console.log('Database connection closed');
  }
};

// Execute the seed function
const runSeedProcess = async () => {
  try {
    // First seed the database with validation dataset and cases
    await seedDatabase();
    
    // Then generate sample validation metrics
    await generateSampleValidationMetrics();
    
    console.log('Seeding process completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error in seed process:', error);
    process.exit(1);
  }
};

runSeedProcess();