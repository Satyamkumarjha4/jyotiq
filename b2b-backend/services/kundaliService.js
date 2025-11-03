// services/kundaliService.js
const axios = require('axios');
const Kundali = require('../models/Kundali');

class KundaliService {
  constructor() {
    this.planetsOrder = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
    this.signs = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
  }

  // Convert latitude/longitude to astrological coordinates
  async getGeoCoordinates(placeName) {
    try {
      // You would typically use a geocoding service here
      // For demo purposes, returning mock coordinates
      const coordinates = {
        'Mumbai, India': { latitude: 19.0760, longitude: 72.8777 },
        'Delhi, India': { latitude: 28.6139, longitude: 77.2090 },
        'New York, USA': { latitude: 40.7128, longitude: -74.0060 },
        // Add more cities as needed
      };

      return coordinates[placeName] || { latitude: 0, longitude: 0 };
    } catch (error) {
      console.error('Geocoding error:', error);
      return { latitude: 0, longitude: 0 };
    }
  }

  // Calculate planetary positions using Swiss Ephemeris or similar
  async calculatePlanetaryPositions(dateTime, coordinates) {
    // In a real implementation, you would use an astronomy library
    // like Swiss Ephemeris or similar to calculate actual planetary positions
    
    // This is a simulation for demonstration purposes
    const positions = [];
    
    for (let i = 0; i < this.planetsOrder.length; i++) {
      const planet = this.planetsOrder[i];
      const houseNumber = (i % 12) + 1;
      const signIndex = Math.floor(Math.random() * 12);
      const degrees = Math.random() * 30;
      
      positions.push({
        name: planet,
        sign: this.signs[signIndex],
        house: houseNumber,
        degrees: parseFloat(degrees.toFixed(2))
      });
    }
    
    return positions;
  }

  // Calculate house positions
  calculateHousePositions(dateTime, coordinates) {
    const houses = [];
    
    for (let i = 1; i <= 12; i++) {
      const signIndex = (i - 1) % 12;
      houses.push({
        number: i,
        sign: this.signs[signIndex],
        planets: [] // Will be populated based on planetary positions
      });
    }
    
    return houses;
  }

  // Calculate planetary aspects
  calculateAspects(planets) {
    const aspects = [];
    const aspectTypes = ['conjunction', 'opposition', 'trine', 'square', 'sextile'];
    
    for (let i = 0; i < planets.length; i++) {
      for (let j = i + 1; j < planets.length; j++) {
        // Simulate aspect calculation
        const aspectType = aspectTypes[Math.floor(Math.random() * aspectTypes.length)];
        const orb = Math.random() * 5;
        
        aspects.push({
          planet1: planets[i].name,
          planet2: planets[j].name,
          aspect: aspectType,
          orb: parseFloat(orb.toFixed(2))
        });
      }
    }
    
    return aspects;
  }

  // Main method to generate a complete Kundali
  async generateKundali(userId, birthDetails) {
    try {
      const { dateOfBirth, timeOfBirth, placeOfBirth } = birthDetails;
      
      // Get geocoordinates
      const coordinates = await this.getGeoCoordinates(placeOfBirth);
      
      // Combine date and time
      const dateTime = new Date(`${dateOfBirth}T${timeOfBirth}`);
      
      // Calculate planetary positions
      const planets = await this.calculatePlanetaryPositions(dateTime, coordinates);
      
      // Calculate house positions
      const houses = this.calculateHousePositions(dateTime, coordinates);
      
      // Assign planets to houses
      planets.forEach(planet => {
        const house = houses.find(h => h.number === planet.house);
        if (house) {
          house.planets.push(planet.name);
        }
      });
      
      // Calculate aspects
      const aspects = this.calculateAspects(planets);
      
      // Create Kundali document
      const kundali = new Kundali({
        userId,
        birthDetails: {
          dateOfBirth,
          timeOfBirth,
          placeOfBirth: {
            name: placeOfBirth,
            latitude: coordinates.latitude,
            longitude: coordinates.longitude
          }
        },
        planets,
        houses,
        aspects
      });
      
      await kundali.save();
      return kundali;
    } catch (error) {
      console.error('Kundali generation error:', error);
      throw error;
    }
  }
}

module.exports = new KundaliService();
