require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/database');
const searchService = require('../services/searchService');
const vectorService = require('../services/vectorService');

async function testFrameworkSearch() {
  try {
    // Connect to MongoDB
    await connectDB();
    console.log('📊 Connected to MongoDB');

    // Initialize vector service
    await vectorService.initialize();
    console.log('🔗 Vector service initialized');

    // Example user chart (you would get this from your chart calculation API)
    const userChart = {
      planetPositions: {
        Sun: { house: "10", sign: "Capricorn" },
        Moon: { house: "4", sign: "Cancer" },
        Venus: { house: "7", sign: "Libra" },
        Mars: { house: "1", sign: "Aries" },
        Jupiter: { house: "9", sign: "Sagittarius" },
        Saturn: { house: "6", sign: "Virgo" },
        Mercury: { house: "3", sign: "Gemini" },
        Rahu: { house: "11", sign: "Aquarius" },
        Ketu: { house: "5", sign: "Leo" }
      },
      ascendant: "Aries",
      currentDasha: "Venus",
      currentAntardasha: "Jupiter",
      yogas: ["Gajakesari Yoga", "Raja Yoga"],
      significantHouses: ["7", "9", "11"]
    };

    // Test various questions
    const testQuestions = [
      "When will I get married?",
    //   "Will my marriage be happy?",
    //   "What kind of spouse will I have?",
    //   "When is the best time for marriage?",
    //   "Will I have love marriage or arranged marriage?",
    //   "What will be my career path?",
    //   "When will I get a job promotion?",
    //   "Should I start my own business?",
    //   "What health issues should I be careful about?",
    //   "Will I have children?"
    ];

    console.log('\n🔍 Testing getBestFramework for various questions:\n');

    for (const question of testQuestions) {
      console.log(`\n❓ Question: "${question}"`);
      
      const result = await searchService.getBestFramework(question, userChart);
      
      if (result.success) {
        console.log(`✅ Found framework: ${result.framework.title}`);
        console.log(`📊 Confidence: ${result.confidence}`);
        console.log(`📈 Relevance Score: ${result.framework.relevanceScore.toFixed(3)}`);
        console.log(`📝 Main Question: ${result.framework.mainQuestionAddressed}`);
        console.log(`🔢 Steps: ${result.framework.stepsCount || result.framework.analysisSteps?.length || 0}`);
      } else {
        console.log(`❌ ${result.message}`);
      }
    }

    // Detailed example with one question
    console.log('\n\n📋 DETAILED EXAMPLE - Marriage Timing Question:\n');
    
    const marriageResult = await searchService.getBestFramework(
      "When will I get married?", 
      userChart
    );

    if (marriageResult.success) {
      const framework = marriageResult.framework;
      
      console.log('Framework Details:');
      console.log('================');
      console.log(`Title: ${framework.title}`);
      console.log(`Category: ${framework.category}`);
    //   console.log(`Description: ${framework.description}`);
    //   console.log(`Complexity: ${framework.complexityLevel}`);
    //   console.log(`\nKey Factors: ${framework.keyAstrologicalFactorsSummary.join(', ')}`);
      
    //   if (framework.analysisSteps && framework.analysisSteps.length > 0) {
    //     console.log('\nAnalysis Steps:');
    //     console.log('==============');
        
    //     framework.analysisSteps.forEach(step => {
    //       console.log(`\nStep ${step.stepNumber}: ${step.stepTitle}`);
    //       console.log(`Description: ${step.description}`);
    //       if (step.housesToExamine?.length > 0) {
    //         console.log(`Houses to examine: ${step.housesToExamine.join(', ')}`);
    //       }
    //       if (step.planetsToExamine?.length > 0) {
    //         console.log(`Planets to examine: ${step.planetsToExamine.join(', ')}`);
    //       }
    //     });
    //   }
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

// Run the test
testFrameworkSearch();