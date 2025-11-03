// services/webappIntegration.js
const axios = require('axios');
const Kundali = require('../models/Kundali');
const Agent = require('../models/Agent');

class WebappIntegration {
  constructor() {
    this.webappUrl = process.env.WEBAPP_URL || 'http://localhost:5000';
    this.apiKey = process.env.WEBAPP_API_KEY;
  }

  // Format Kundali data for webapp.py API
  formatKundaliForWebapp(kundaliData) {
    return {
      birth_details: {
        date: kundaliData.birthDetails.dateOfBirth,
        time: kundaliData.birthDetails.timeOfBirth,
        latitude: kundaliData.birthDetails.placeOfBirth.latitude,
        longitude: kundaliData.birthDetails.placeOfBirth.longitude,
        timezone: 'Asia/Kolkata' // You may want to dynamically determine this
      },
      chart_data: {
        planets: kundaliData.planets.map(planet => ({
          name: planet.name,
          longitude: this.signAndDegreesToLongitude(planet.sign, planet.degrees),
          latitude: 0, // Assuming all planets on ecliptic for simplicity
          house: planet.house
        })),
        houses: kundaliData.houses.map(house => ({
          id: house.number,
          sign: house.sign,
          degree: this.signToStartDegree(house.sign)
        }))
      }
    };
  }

  // Convert sign and degrees to ecliptic longitude
  signAndDegreesToLongitude(sign, degrees) {
    const signIndexes = {
      'Aries': 0, 'Taurus': 1, 'Gemini': 2, 'Cancer': 3,
      'Leo': 4, 'Virgo': 5, 'Libra': 6, 'Scorpio': 7,
      'Sagittarius': 8, 'Capricorn': 9, 'Aquarius': 10, 'Pisces': 11
    };
    return (signIndexes[sign] * 30) + degrees;
  }

  // Get the starting degree of a sign
  signToStartDegree(sign) {
    const signIndexes = {
      'Aries': 0, 'Taurus': 30, 'Gemini': 60, 'Cancer': 90,
      'Leo': 120, 'Virgo': 150, 'Libra': 180, 'Scorpio': 210,
      'Sagittarius': 240, 'Capricorn': 270, 'Aquarius': 300, 'Pisces': 330
    };
    return signIndexes[sign];
  }

  // Call webapp.py API endpoint for predictions
  async getPredictionFromWebapp(agentType, kundaliData) {
    try {
      const formattedData = this.formatKundaliForWebapp(kundaliData);
      
      const response = await axios.post(`${this.webappUrl}/api/predict`, {
        agent_type: agentType,
        chart_data: formattedData,
        query_type: 'general' // You can customize this based on requirements
      }, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      return response.data.prediction;
    } catch (error) {
      console.error('Webapp API call failed:', error);
      throw new Error('Failed to get prediction from external service');
    }
  }

  // Integrate with existing agent system
  async getEnhancedPrediction(agentName, kundaliData) {
    try {
      // Get the agent configuration
      const agent = await Agent.findOne({ name: agentName });
      if (!agent) throw new Error('Agent not found');

      // Try to get prediction from webapp.py first
      let externalPrediction = null;
      try {
        externalPrediction = await this.getPredictionFromWebapp(agentName, kundaliData);
      } catch (error) {
        console.warn('External prediction failed, falling back to internal model');
      }

      // Get internal prediction using existing LLM service
      const internalPrediction = await require('./llmService').generateAgentResponse(agent, kundaliData);

      // Combine predictions if both are available
      if (externalPrediction) {
        return this.combinePredictions(internalPrediction, externalPrediction);
      }

      return internalPrediction;
    } catch (error) {
      console.error('Enhanced prediction error:', error);
      throw error;
    }
  }

  // Combine predictions from internal and external sources
  combinePredictions(internalPrediction, externalPrediction) {
    return `
=== Analysis Overview ===
${internalPrediction}

=== Detailed Insights ===
${externalPrediction}

=== Combined Summary ===
Based on both traditional astrological analysis and advanced computational models, here's a comprehensive view of your chart:
${this.createCombinedSummary(internalPrediction, externalPrediction)}
    `.trim();
  }

  createCombinedSummary(internal, external) {
    // This is a simplified version - you'd want more sophisticated NLP here
    return `${internal.substring(0, 200)}... ${external.substring(0, 200)}...`;
  }
}

module.exports = new WebappIntegration();
