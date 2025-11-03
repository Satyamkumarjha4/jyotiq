const { getGeminiApiForAgent } = require('./llmService');

class DashaTimingService {
  /**
   * Extract marriage-relevant planets from LLM response
   */
  extractMarriagePlanets(llmResponse, userChart) {
    console.log(`[DASHA_TIMING] 🔍 Extracting marriage planets from response`);
    
    const marriagePlanets = new Set();
    const response = llmResponse.toLowerCase();
    
    // Standard marriage significators
    const defaultMarriagePlanets = ['venus', 'jupiter'];
    
    // 7th house ruler (varies by ascendant)
    const seventhHouseRulers = {
      'aries': 'venus',
      'taurus': 'mars', 
      'gemini': 'jupiter',
      'cancer': 'saturn',
      'leo': 'saturn',
      'virgo': 'jupiter',
      'libra': 'mars',
      'scorpio': 'venus',
      'sagittarius': 'mercury',
      'capricorn': 'moon',
      'aquarius': 'sun',
      'pisces': 'mercury'
    };
    
    // Add 7th house ruler if ascendant is known and is a string
    if (userChart?.ascendant && typeof userChart.ascendant === 'string') {
      const ascendantSign = userChart.ascendant.toLowerCase();
      const seventhRuler = seventhHouseRulers[ascendantSign];
      if (seventhRuler) {
        marriagePlanets.add(seventhRuler);
      }
    }
    
    // Add default significators
    defaultMarriagePlanets.forEach(planet => marriagePlanets.add(planet));
    
    // Extract planets mentioned in LLM response
    const planetKeywords = {
      'venus': ['venus', 'shukra'],
      'jupiter': ['jupiter', 'guru', 'brihaspati'],
      'mars': ['mars', 'mangal'],
      'saturn': ['saturn', 'shani'],
      'mercury': ['mercury', 'budh'],
      'sun': ['sun', 'surya'],
      'moon': ['moon', 'chandra'],
      'rahu': ['rahu'],
      'ketu': ['ketu']
    };
    
    // Check which planets are mentioned in the response
    Object.entries(planetKeywords).forEach(([planet, keywords]) => {
      keywords.forEach(keyword => {
        if (response.includes(keyword)) {
          marriagePlanets.add(planet);
        }
      });
    });
    
    // Check for specific marriage-related phrases
    const marriageSignificators = [
      'seventh house', '7th house', 'marriage house',
      'spouse', 'partner', 'relationship'
    ];
    
    marriageSignificators.forEach(phrase => {
      if (response.includes(phrase)) {
        // If 7th house is mentioned, ensure we have its ruler
        if (userChart?.ascendant && typeof userChart.ascendant === 'string') {
          const ascendantSign = userChart.ascendant.toLowerCase();
          const seventhRuler = seventhHouseRulers[ascendantSign];
          if (seventhRuler) {
            marriagePlanets.add(seventhRuler);
          }
        }
      }
    });
    
    const extractedPlanets = Array.from(marriagePlanets);
    console.log(`[DASHA_TIMING] ✅ Extracted marriage planets:`, extractedPlanets);
    
    return extractedPlanets;
  }

  /**
   * Find relevant dasha periods for marriage planets
   */
  findRelevantDashaPeriods(dashaData, marriagePlanets, timeframe = 5) {
    console.log(`[DASHA_TIMING] 🔍 Searching for relevant dasha periods`);
    console.log(`[DASHA_TIMING] 📋 Marriage planets to look for:`, marriagePlanets);
    
    if (!dashaData || !dashaData.dasha_list) {
      console.error(`[DASHA_TIMING] ❌ Invalid dasha data`);
      return [];
    }
    
    const relevantPeriods = [];
    const currentDate = new Date();
    const futureLimit = new Date();
    futureLimit.setFullYear(currentDate.getFullYear() + timeframe);
    
    // Normalize planet names for comparison
    const normalizedMarriagePlanets = marriagePlanets.map(p => 
      this.normalizePlanetName(p)
    );
    
    console.log(`[DASHA_TIMING] 🎯 Normalized marriage planets:`, normalizedMarriagePlanets);
    
    // Search through all dasha periods
    dashaData.dasha_list.forEach(mahaDasha => {
      const mahaPlanet = this.normalizePlanetName(mahaDasha.maha_dasha_planet);
      
      mahaDasha.antar_dashas?.forEach(antarDasha => {
        const antarPlanet = this.normalizePlanetName(antarDasha.antar_dasha_planet);
        const antarStartDate = this.parseDate(antarDasha.antar_start_date);
        const antarEndDate = this.parseDate(antarDasha.antar_end_date);
        
        // Check if this period is relevant and within timeframe
        if (antarStartDate && antarEndDate && 
            antarStartDate <= futureLimit && antarEndDate >= currentDate) {
          
          // Check if either Maha or Antar dasha involves marriage planets
          const isMarriageRelevant = normalizedMarriagePlanets.includes(mahaPlanet) || 
                                   normalizedMarriagePlanets.includes(antarPlanet);
          
          if (isMarriageRelevant) {
            relevantPeriods.push({
              type: 'antardasha',
              mahaDasha: mahaDasha.maha_dasha_planet,
              antarDasha: antarDasha.antar_dasha_planet,
              startDate: antarDasha.antar_start_date,
              endDate: antarDasha.antar_end_date,
              relevanceScore: this.calculateRelevanceScore(mahaPlanet, antarPlanet, normalizedMarriagePlanets),
              isCurrentPeriod: this.isCurrentPeriod(antarStartDate, antarEndDate, currentDate)
            });
          }
          
          // Also check Pratyantardasha periods for more precision
          antarDasha.pratyantar_dashas?.forEach(pratyantarDasha => {
            const pratyantarPlanet = this.normalizePlanetName(pratyantarDasha.pratyantar_dasha_planet);
            const pratyantarStartDate = this.parseDate(pratyantarDasha.pratyantar_start_date);
            const pratyantarEndDate = this.parseDate(pratyantarDasha.pratyantar_end_date);
            
            if (pratyantarStartDate && pratyantarEndDate && 
                pratyantarStartDate <= futureLimit && pratyantarEndDate >= currentDate) {
              
              const isPratyantarRelevant = normalizedMarriagePlanets.includes(mahaPlanet) || 
                                        normalizedMarriagePlanets.includes(antarPlanet) ||
                                        normalizedMarriagePlanets.includes(pratyantarPlanet);
              
              if (isPratyantarRelevant) {
                relevantPeriods.push({
                  type: 'pratyantardasha',
                  mahaDasha: mahaDasha.maha_dasha_planet,
                  antarDasha: antarDasha.antar_dasha_planet,
                  pratyantarDasha: pratyantarDasha.pratyantar_dasha_planet,
                  startDate: pratyantarDasha.pratyantar_start_date,
                  endDate: pratyantarDasha.pratyantar_end_date,
                  relevanceScore: this.calculateRelevanceScore(mahaPlanet, antarPlanet, normalizedMarriagePlanets, pratyantarPlanet),
                  isCurrentPeriod: this.isCurrentPeriod(pratyantarStartDate, pratyantarEndDate, currentDate)
                });
              }
            }
          });
        }
      });
    });
    
    // Sort by relevance score and date
    relevantPeriods.sort((a, b) => {
      // Current periods first
      if (a.isCurrentPeriod && !b.isCurrentPeriod) return -1;
      if (!a.isCurrentPeriod && b.isCurrentPeriod) return 1;
      
      // Then by relevance score
      if (a.relevanceScore !== b.relevanceScore) {
        return b.relevanceScore - a.relevanceScore;
      }
      
      // Then by start date
      const dateA = this.parseDate(a.startDate);
      const dateB = this.parseDate(b.startDate);
      return dateA - dateB;
    });
    
    console.log(`[DASHA_TIMING] ✅ Found ${relevantPeriods.length} relevant periods`);
    return relevantPeriods.slice(0, 10); // Return top 10 most relevant periods
  }

  /**
   * Calculate relevance score for a dasha period
   */
  calculateRelevanceScore(mahaPlanet, antarPlanet, marriagePlanets, pratyantarPlanet = null) {
    let score = 0;
    
    // Primary marriage significators get higher scores
    const primarySignificators = ['venus', 'jupiter'];
    
    if (primarySignificators.includes(mahaPlanet)) score += 3;
    if (primarySignificators.includes(antarPlanet)) score += 2;
    if (pratyantarPlanet && primarySignificators.includes(pratyantarPlanet)) score += 1;
    
    // Any marriage planet involvement
    if (marriagePlanets.includes(mahaPlanet)) score += 2;
    if (marriagePlanets.includes(antarPlanet)) score += 1.5;
    if (pratyantarPlanet && marriagePlanets.includes(pratyantarPlanet)) score += 1;
    
    // Specific beneficial combinations
    if ((mahaPlanet === 'venus' && antarPlanet === 'jupiter') ||
        (mahaPlanet === 'jupiter' && antarPlanet === 'venus')) {
      score += 2;
    }
    
    return score;
  }

  /**
   * Generate timing-specific response using found periods
   */
  async generateTimingResponse(originalResponse, relevantPeriods, userChart, userQuestion) {
    console.log(`[DASHA_TIMING] 🤖 Generating timing-specific response`);
    
    if (relevantPeriods.length === 0) {
      console.log(`[DASHA_TIMING] ⚠️ No relevant periods found`);
      return originalResponse + "\n\nBased on your current dasha periods, I couldn't identify specific favorable marriage timing windows in the near future. Consider consulting with an astrologer for more detailed timing analysis.";
    }
    
    // Format periods for the prompt
    
    const periodsText = relevantPeriods.map(period => {
      if (period.type === 'pratyantardasha') {
        return `${period.mahaDasha}/${period.antarDasha}/${period.pratyantarDasha}: ${period.startDate} to ${period.endDate}${period.isCurrentPeriod ? ' (CURRENT)' : ''}`;
      } else {
        return `${period.mahaDasha}/${period.antarDasha}: ${period.startDate} to ${period.endDate}${period.isCurrentPeriod ? ' (CURRENT)' : ''}`;
      }
    }).join('\n');
    
    const prompt = `You are an expert Vedic astrologer providing SPECIFIC MARRIAGE TIMING based on dasha periods. 

ORIGINAL QUESTION: ${userQuestion}

PREVIOUS ANALYSIS: ${originalResponse}

RELEVANT DASHA PERIODS FOR MARRIAGE:
${periodsText}

USER'S CHART INFO:
- Ascendant: ${userChart?.ascendant || 'Unknown'}
- Current Dasha: ${userChart?.currentDasha || 'Unknown'}
- Current Antardasha: ${userChart?.currentAntardasha || 'Unknown'}

INSTRUCTIONS:
1. Provide SPECIFIC TIMING for marriage based on the dasha periods listed above
2. Explain WHY these periods are favorable for marriage
3. Give confidence levels (High/Medium/Low) for each period
4. Mention the most promising 2-3 periods with exact dates
5. Keep the original analysis but ADD the specific timing information
6. Be encouraging and positive while being realistic
7. Use the format: "Based on your dasha periods analysis..."

Focus on ACTIONABLE TIMING that the user can plan around. Be specific about months and years.`;

    try {
      const callGeminiApi = getGeminiApiForAgent();
      const timingResponse = await callGeminiApi(prompt, {
        temperature: 0.7,
        maxOutputTokens: 1200
      });

      console.log(`[DASHA_TIMING] ✅ Generated timing-specific response`);
      return timingResponse;
    } catch (error) {
      console.error(`[DASHA_TIMING] ❌ Error generating timing response:`, error);
      return originalResponse + "\n\nI apologize, but I encountered an issue while analyzing your specific dasha timing. The general analysis above still applies.";
    }
  }

  /**
   * Main method to process marriage timing
   */
  async processMarriageTiming(originalResponse, dashaData, userChart, userQuestion) {
    console.log(`[DASHA_TIMING] 🚀 Starting marriage timing analysis`);
    
    try {
      // Step 1: Extract marriage-relevant planets from LLM response
      const marriagePlanets = this.extractMarriagePlanets(originalResponse, userChart);
      
      // Step 2: Find relevant dasha periods
      const relevantPeriods = this.findRelevantDashaPeriods(dashaData, marriagePlanets);
      
      // Step 3: Generate timing-specific response
      const timingResponse = await this.generateTimingResponse(
        originalResponse, 
        relevantPeriods, 
        userChart, 
        userQuestion
      );
      
      console.log(`[DASHA_TIMING] ✅ Marriage timing analysis complete`);
      
      return {
        success: true,
        originalResponse,
        timingResponse,
        marriagePlanets,
        relevantPeriods: relevantPeriods.slice(0, 5), // Top 5 for metadata
        processingSteps: {
          planetsExtracted: marriagePlanets.length,
          periodsAnalyzed: relevantPeriods.length,
          currentPeriodIncluded: relevantPeriods.some(p => p.isCurrentPeriod)
        }
      };
      
    } catch (error) {
      console.error(`[DASHA_TIMING] ❌ Error in marriage timing analysis:`, error);
      return {
        success: false,
        originalResponse,
        timingResponse: originalResponse,
        error: error.message
      };
    }
  }

  /**
   * Utility methods
   */
  normalizePlanetName(planetName) {
    if (!planetName) return '';
    
    const normalized = planetName.toLowerCase().trim();
    const mappings = {
      'sun': 'sun',
      'moon': 'moon', 
      'mars': 'mars',
      'mercury': 'mercury',
      'jupiter': 'jupiter',
      'venus': 'venus',
      'saturn': 'saturn',
      'rahu': 'rahu',
      'ketu': 'ketu'
    };
    
    return mappings[normalized] || normalized;
  }

  parseDate(dateString) {
    if (!dateString) return null;
    
    try {
      // Handle DD-MM-YYYY format
      const parts = dateString.split('-');
      if (parts.length === 3) {
        const day = parseInt(parts[0]);
        const month = parseInt(parts[1]) - 1; // JavaScript months are 0-indexed
        const year = parseInt(parts[2]);
        return new Date(year, month, day);
      }
    } catch (error) {
      console.error(`[DASHA_TIMING] ❌ Error parsing date: ${dateString}`, error);
    }
    
    return null;
  }

  isCurrentPeriod(startDate, endDate, currentDate) {
    return startDate <= currentDate && endDate >= currentDate;
  }

  /**
   * Format periods for display
   */
  formatPeriodsForDisplay(periods) {
    return periods.map(period => ({
      period: `${period.mahaDasha}/${period.antarDasha}${period.pratyantarDasha ? `/${period.pratyantarDasha}` : ''}`,
      duration: `${period.startDate} to ${period.endDate}`,
      type: period.type,
      relevanceScore: period.relevanceScore,
      isCurrent: period.isCurrentPeriod,
      confidence: period.relevanceScore >= 4 ? 'High' : period.relevanceScore >= 2 ? 'Medium' : 'Low'
    }));
  }
}

module.exports = new DashaTimingService();