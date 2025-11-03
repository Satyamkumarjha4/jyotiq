const mongoose = require('mongoose');
const Agent = require('../models/Agent');
const AnalysisFramework = require('../models/AnalysisFramework');

// Connect to MongoDB
const connectDB = require('../config/database');

const defaultAgents = [
  {
    name: 'general',
    displayName: 'General Astrologer',
    description: 'Comprehensive astrological guidance covering all aspects of life',
    icon: 'PsychologyIcon',
    color: 'primary',
    category: 'general',
    isSystemAgent: true,
    capabilities: {
      canAnalyzeMarriage: true,
      canAnalyzeCareer: true,
      canAnalyzeHealth: true,
      canAnalyzeTiming: true,
      canAnalyzeWealth: true,
      canGenerateReports: true
    },
    modelConfig: {
      modelId: 'gemini-2.0-flash',
      temperature: 0.7,
      maxTokens: 3000,
      systemPrompt: 'You are an expert Vedic astrologer with deep knowledge in all aspects of astrological analysis. Provide comprehensive, accurate, and insightful guidance based on the user\'s birth chart and planetary positions.'
    },
    tokensRequired: 1,
    frameworkCategories: [] // Will be populated with all available frameworks
  },
  {
    name: 'marriage',
    displayName: 'Marriage & Relationship Expert',
    description: 'Specialized in marriage timing, compatibility, and relationship insights',
    icon: 'LoveIcon',
    color: 'secondary',
    category: 'marriage',
    isSystemAgent: true,
    capabilities: {
      canAnalyzeMarriage: true,
      canAnalyzeCareer: false,
      canAnalyzeHealth: false,
      canAnalyzeTiming: true,
      canAnalyzeWealth: false,
      canGenerateReports: true
    },
    modelConfig: {
      modelId: 'gemini-2.0-flash',
      temperature: 0.7,
      maxTokens: 3000,
      systemPrompt: 'You are a specialized Vedic astrologer focused on marriage, relationships, and compatibility analysis. Use your expertise in the 7th house, Venus, Jupiter, and marriage-related yogas to provide detailed insights.'
    },
    tokensRequired: 1,
    frameworkCategories: ['marriage', 'relationship', 'compatibility']
  },
  {
    name: 'career',
    displayName: 'Career & Professional Advisor',
    description: 'Expert guidance on career choices, job changes, and professional success',
    icon: 'CareerIcon',
    color: 'success',
    category: 'career',
    isSystemAgent: true,
    capabilities: {
      canAnalyzeMarriage: false,
      canAnalyzeCareer: true,
      canAnalyzeHealth: false,
      canAnalyzeTiming: true,
      canAnalyzeWealth: true,
      canGenerateReports: true
    },
    modelConfig: {
      modelId: 'gemini-2.0-flash',
      temperature: 0.7,
      maxTokens: 3000,
      systemPrompt: 'You are a specialized Vedic astrologer focused on career and professional matters. Analyze the 10th house, Saturn, Jupiter, and career-related yogas to provide detailed professional guidance.'
    },
    tokensRequired: 1,
    frameworkCategories: ['career', 'profession', 'business']
  },
  {
    name: 'health',
    displayName: 'Health & Wellness Consultant',
    description: 'Health analysis, wellness guidance, and medical astrology insights',
    icon: 'HealthIcon',
    color: 'error',
    category: 'health',
    isSystemAgent: true,
    capabilities: {
      canAnalyzeMarriage: false,
      canAnalyzeCareer: false,
      canAnalyzeHealth: true,
      canAnalyzeTiming: true,
      canAnalyzeWealth: false,
      canGenerateReports: true
    },
    modelConfig: {
      modelId: 'gemini-2.0-flash',
      temperature: 0.7,
      maxTokens: 3000,
      systemPrompt: 'You are a specialized Vedic astrologer focused on health and medical astrology. Analyze the 6th house, Saturn, Mars, and health-related planetary combinations to provide wellness insights.'
    },
    tokensRequired: 1,
    frameworkCategories: ['health', 'medical', 'wellness']
  },
  {
    name: 'timing',
    displayName: 'Timing & Dasha Specialist',
    description: 'Expert in auspicious timing, dasha analysis, and planetary periods',
    icon: 'ScheduleIcon',
    color: 'warning',
    category: 'timing',
    isSystemAgent: true,
    capabilities: {
      canAnalyzeMarriage: true,
      canAnalyzeCareer: true,
      canAnalyzeHealth: true,
      canAnalyzeTiming: true,
      canAnalyzeWealth: true,
      canGenerateReports: true
    },
    modelConfig: {
      modelId: 'gemini-2.0-flash',
      temperature: 0.7,
      maxTokens: 3000,
      systemPrompt: 'You are a specialized Vedic astrologer focused on timing analysis, dasha systems, and transits. Provide detailed timing predictions using Vimshottari Dasha, transits, and muhurta principles.'
    },
    tokensRequired: 1,
    frameworkCategories: ['timing', 'dasha', 'transit', 'muhurta']
  }
];

async function seedDefaultAgents() {
  try {
    console.log('🌱 Starting to seed default agents...');
    
    await connectDB();
    console.log('✅ Connected to MongoDB');

    // Get all available frameworks
    const allFrameworks = await AnalysisFramework.find({}, '_id title category').lean();
    console.log(`📚 Found ${allFrameworks.length} frameworks in database`);

    if (allFrameworks.length === 0) {
      console.warn('⚠️ No frameworks found in database. Please seed frameworks first.');
      return;
    }

    for (const agentData of defaultAgents) {
      console.log(`\n🤖 Processing agent: ${agentData.displayName}`);
      
      // Check if agent already exists
      const existingAgent = await Agent.findOne({ name: agentData.name });
      if (existingAgent) {
        console.log(`⏭️ Agent "${agentData.name}" already exists, skipping...`);
        continue;
      }

      // Assign frameworks based on categories
      let assignedFrameworks = [];
      
      if (agentData.name === 'general') {
        // General agent gets all frameworks
        assignedFrameworks = allFrameworks.map(f => f._id);
        console.log(`📋 Assigned ALL ${assignedFrameworks.length} frameworks to general agent`);
      } else {
        // Specialized agents get frameworks matching their categories
        assignedFrameworks = allFrameworks
          .filter(framework => 
            agentData.frameworkCategories.some(category => 
              framework.category.toLowerCase().includes(category.toLowerCase()) ||
              framework.title.toLowerCase().includes(category.toLowerCase())
            )
          )
          .map(f => f._id);
        
        console.log(`📋 Assigned ${assignedFrameworks.length} frameworks to ${agentData.name} agent based on categories: ${agentData.frameworkCategories.join(', ')}`);
      }

      // Create the agent
      const agent = new Agent({
        ...agentData,
        assignedFrameworks,
        createdBy: null // System agent
      });

      await agent.save();
      console.log(`✅ Created agent: ${agentData.displayName} with ${assignedFrameworks.length} frameworks`);
    }

    console.log('\n🎉 Default agents seeding completed successfully!');
    
    // Print summary
    const agentCount = await Agent.countDocuments();
    const systemAgentCount = await Agent.countDocuments({ isSystemAgent: true });
    console.log(`\n📊 Summary:`);
    console.log(`   Total agents: ${agentCount}`);
    console.log(`   System agents: ${systemAgentCount}`);
    console.log(`   Custom agents: ${agentCount - systemAgentCount}`);

  } catch (error) {
    console.error('❌ Error seeding default agents:', error);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Database connection closed');
  }
}

// Run the seeding function if this script is executed directly
if (require.main === module) {
  seedDefaultAgents();
}

module.exports = seedDefaultAgents;
