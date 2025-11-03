const mongoose = require('mongoose');
const Agent = require('../models/Agent');
require('dotenv').config();

const agentTemplates = [
    {
        name: 'love_relationship',
        displayName: 'Love & Relationships',
        description: 'Get insights about your love life and relationships',
        tokensRequired: 10,
        isActive: true,
        modelConfig: {
            modelId: 'gemini-pro',
            temperature: 0.7,
            maxTokens: 1000,
            systemPrompt: `You are an expert astrologer specializing in love and relationships. Analyze the provided birth chart and provide insights about the person's romantic life, compatibility, marriage prospects, and relationship patterns.`
        }
    },
    {
        name: 'career_job',
        displayName: 'Career & Profession',
        description: 'Understand your career path and opportunities',
        tokensRequired: 8,
        isActive: true,
        modelConfig: {
            modelId: 'gemini-pro',
            temperature: 0.5,
            maxTokens: 1000,
            systemPrompt: `You are an expert astrologer specializing in career and professional life. Analyze the provided birth chart and offer guidance about career paths, professional growth, job changes, and business opportunities.`
        }
    },
    {
        name: 'health_wellness',
        displayName: 'Health & Wellness',
        description: 'Health predictions and wellness guidance',
        tokensRequired: 8,
        isActive: true,
        modelConfig: {
            modelId: 'gemini-pro',
            temperature: 0.6,
            maxTokens: 1000,
            systemPrompt: `You are an expert astrologer specializing in health and wellness. Analyze the provided birth chart to identify potential health concerns, wellness tips, and periods that require extra care for health.`
        }
    },
    {
        name: 'finance_wealth',
        displayName: 'Finance & Wealth',
        description: 'Financial prospects and wealth predictions',
        tokensRequired: 10,
        isActive: true,
        modelConfig: {
            modelId: 'gemini-pro',
            temperature: 0.5,
            maxTokens: 1000,
            systemPrompt: `You are an expert astrologer specializing in finance and wealth. Analyze the provided birth chart to provide insights about financial prospects, wealth accumulation, investment opportunities, and periods of financial growth.`
        }
    },
    {
        name: 'foreign_settlement',
        displayName: 'Foreign Travel & Settlement',
        description: 'Insights about foreign travels and settlement',
        tokensRequired: 6,
        isActive: true,
        modelConfig: {
            modelId: 'gemini-pro',
            temperature: 0.6,
            maxTokens: 1000,
            systemPrompt: `You are an expert astrologer specializing in foreign travel and settlement. Analyze the provided birth chart to provide insights about foreign travel opportunities, chances of settling abroad, and periods favorable for international connections.`
        }
    }
];

async function seedAgents() {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/astrology_ai');
        console.log('Connected to MongoDB');

        // Clear existing agents
        await Agent.deleteMany({});
        console.log('Cleared existing agents');

        // Insert new agents
        const createdAgents = await Agent.insertMany(agentTemplates);
        console.log(`Successfully seeded ${createdAgents.length} agents`);

        // Display created agents
        console.log('\nCreated Agents:');
        createdAgents.forEach(agent => {
            console.log(`- ${agent.displayName} (${agent.name})`);
        });

        process.exit(0);
    } catch (error) {
        console.error('Error seeding agents:', error);
        process.exit(1);
    }
}

// Run the seed function
seedAgents();
