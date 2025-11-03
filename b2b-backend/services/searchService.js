const vectorService = require('./vectorService');
const { AnalysisFramework } = require('../models');
// const { cacheService } = require('./cacheService'); // Backend cache service
const axios = require('axios');

class SearchService {

  constructor() {
    // Reference to thinking logger (will be injected)
    this.thinkingLogger = null;
  }

  /**
   * Set thinking logger (called from AIAgentService)
   */
  setThinkingLogger(thinkingLogger) {
    this.thinkingLogger = thinkingLogger;
  }

  /**
   * Log search step with detailed data
   */
  logSearchStep(stepType, title, data, level = 'info', detailedData = {}) {
    if (this.thinkingLogger) {
      this.thinkingLogger.logStep(stepType, title, data, level, [], detailedData);
    }
  }

  /**
   * Perform semantic search for frameworks based on user query
   * @param {string} query - User's question (e.g., "When will I get married?")
   * @param {Object} options - Search options
   * @returns {Promise<Object>} - Search results with frameworks and topic
   */
  async semanticSearch(query, options = {}) {

    try {
      const {
        userChart = null,
        topK = 5,
        scoreThreshold = 0.2,
        includeFullFramework = true,
        agentFrameworks = null
      } = options;

      // Log vector search step
      this.logSearchStep('semantic_search', 'Executing Vector Database Search', {
        topK,
        scoreThreshold,
        hasUserChart: !!userChart,
        agentFrameworkFilter: agentFrameworks ? agentFrameworks.length : 'none'
      }, 'info');

      const vectorResults = await vectorService.searchFrameworks(query, userChart, topK, agentFrameworks);
      console.log(`[SEMANTIC_SEARCH] 📈 Retrieved ${vectorResults.length} results from vector search`);
      console.log("^&*((*)&*) The query is: ",query, vectorResults);
      
      // Log vector results
      this.logSearchStep('semantic_search', 'Vector Search Results Retrieved', {
        totalResults: vectorResults.length,
        topScores: vectorResults.slice(0, 3).map(r => ({
          frameworkId: r.framework._id,
          score: r.score,
          title: r.framework.title
        }))
      }, 'success', {
        fullVectorResults: vectorResults,
        resultAnalysis: {
          averageScore: vectorResults.reduce((sum, r) => sum + r.score, 0) / vectorResults.length,
          scoreRange: {
            highest: Math.max(...vectorResults.map(r => r.score)),
            lowest: Math.min(...vectorResults.map(r => r.score))
          }
        }
      });

      const relevantResults = vectorResults.filter(result => result.score >= scoreThreshold);
      console.log(`[SEMANTIC_SEARCH] ✅ ${relevantResults.length} results passed threshold (${scoreThreshold})`);

      // Log filtering results
      this.logSearchStep('semantic_search', 'Applied Score Threshold Filter', {
        originalCount: vectorResults.length,
        filteredCount: relevantResults.length,
        threshold: scoreThreshold,
        filterEfficiency: `${((relevantResults.length / vectorResults.length) * 100).toFixed(1)}%`
      }, relevantResults.length > 0 ? 'success' : 'warning');

      const topic = this.determineTopic(relevantResults);
      console.log(`[SEMANTIC_SEARCH] 🧠 Determined topic: ${topic}`);

      // Log topic determination
      this.logSearchStep('semantic_search', 'Determined Query Topic', {
        determinedTopic: topic,
        basedOnResults: relevantResults.length
      }, 'info', {
        topicAnalysis: {
          categoryDistribution: this.analyzeCategoryDistribution(relevantResults),
          confidenceLevel: this.calculateTopicConfidence(relevantResults, topic)
        }
      });

      let frameworks = [];
      if (includeFullFramework && relevantResults.length > 0) {
        const frameworkIds = relevantResults.map(r => r.framework._id);
        console.log(`[SEMANTIC_SEARCH] 📄 Fetching full frameworks from DB:`, frameworkIds);

        const fullFrameworks = await AnalysisFramework.find({ _id: { $in: frameworkIds } })
          .populate('sourceRef')
          .lean();

        frameworks = fullFrameworks.map(framework => {
          const vectorResult = relevantResults.find(r => r.framework._id === framework._id.toString());
          return {
            ...framework,
            relevanceScore: vectorResult?.score || 0,
          };
        });

        // frameworks.sort((a, b) => b.relevanceScore - a.relevanceScore);
        // console.log(`[SEMANTIC_SEARCH] 🔃 Sorted frameworks by relevance`);

      } else {
        frameworks = relevantResults.map(r => ({
          ...r.framework,
          relevanceScore: r.score,
        }));
      }

      console.log(`[SEMANTIC_SEARCH] ✅ Semantic search complete with ${frameworks.length} frameworks returned`);
      
      const finalResult = {
        success: true,
        query,
        topic,
        totalResults: frameworks.length,
        frameworks,
      };

      return finalResult;
    } catch (error) {
      console.error('[SEMANTIC_SEARCH] ❌ Error in semantic search:', error);
      
      // Log search error
      this.logSearchStep('semantic_search', 'Semantic Search Failed', {
        error: error.message,
        errorType: error.constructor.name
      }, 'error', {
        fullError: error,
        errorDetails: {
          stack: error.stack,
          query: query,
          options: options
        }
      });
      
      throw error;
    }
  }


  /**
   * Get the best framework for a specific question and fetch required chart data
   */
  async getBestFramework(question, astrouid, userChart, userId, apiToken, agentType = null) {
    
    // Store search start time
    this.searchStartTime = Date.now();

    // Get agent's assigned frameworks if agentType is provided
    let agentFrameworks = null;
    if (agentType) {
      try {
        const Agent = require('../models/Agent');
        const agent = await Agent.findOne({ name: agentType })
          .populate('assignedFrameworks', '_id title category')
          .lean();
        
        if (agent && agent.assignedFrameworks && agent.assignedFrameworks.length > 0) {
          agentFrameworks = agent.assignedFrameworks.map(f => f._id.toString());
          console.log(`[GET_BEST_FRAMEWORK] 🤖 Agent "${agentType}" has ${agentFrameworks.length} assigned frameworks`);
        } else {
          console.log(`[GET_BEST_FRAMEWORK] ⚠️ Agent "${agentType}" has no assigned frameworks, using all frameworks`);
        }
      } catch (error) {
        console.error(`[GET_BEST_FRAMEWORK] ❌ Error fetching agent frameworks:`, error);
      }
    }

    // Log framework search initiation
    this.logSearchStep('framework_search', 'Starting Best Framework Search', {
      question: question.substring(0, 100) + (question.length > 100 ? '...' : ''),
      hasUserChart: !!userChart,
      hasApiToken: !!apiToken,
      astrouidProvided: !!astrouid,
      agentType: agentType,
      agentFrameworksCount: agentFrameworks ? agentFrameworks.length : 'all'
    }, 'info', {
      fullQuestion: question,
      searchParameters: {
        question,
        astrouid,
        userChart,
        userId,
        hasApiToken: !!apiToken,
        agentType,
        agentFrameworkIds: agentFrameworks
      }
    });

    try {
      const results = await this.semanticSearch(question, {
        userChart,
        topK: 1,
        scoreThreshold: 0.2,
        includeFullFramework: true,
        agentFrameworks: agentFrameworks
      });

      if (results.frameworks.length === 0) {
        console.warn(`[GET_BEST_FRAMEWORK] ⚠️ No framework found with score >= 0.8. Retrying with 0.6`);

        // Log fallback attempt
        this.logSearchStep('framework_search', 'No High-Confidence Framework Found', {
          originalThreshold: 8,
          retryingWithLowerThreshold: true
        }, 'warning');

        const fallbackResults = await this.semanticSearch(question, {
          userChart,
          topK: 1,
          scoreThreshold: 0.2,
          includeFullFramework: true,
          agentFrameworks: agentFrameworks
        });

        if (fallbackResults.frameworks.length > 0) {
          console.log(`[GET_BEST_FRAMEWORK] ✅ Found fallback framework with medium confidence`);

          // Log framework selection
          this.thinkingLogger?.logFrameworkSelection(
            fallbackResults.frameworks[0],
            'medium',
            fallbackResults.frameworks[0].relevanceScore
          );

          // Fetch additional chart data for the framework
          const additionalData = await this.fetchAdditionalChartData(
            fallbackResults.frameworks[0],
            userId,
            astrouid,
            userChart,
            apiToken
          );

          return {
            success: true,
            framework: fallbackResults.frameworks[0],
            confidence: 'medium',
            additionalChartData: additionalData,
          };
        }

        console.log(`[GET_BEST_FRAMEWORK] ❌ No framework found even with relaxed threshold`);
        
        // Log complete failure
        this.logSearchStep('framework_search', 'No Suitable Framework Found', {
          reason: 'No frameworks met minimum threshold even with fallback',
          totalAttempts: 2
        }, 'error');

        return {
          success: false,
          message: 'No suitable framework found for this question',
        };
      }

      const confidence = results.frameworks[0].relevanceScore >= 0.9 ? 'high' : 'medium';
      console.log(`[GET_BEST_FRAMEWORK] ✅ Found framework with ${confidence} confidence (score: ${results.frameworks[0].relevanceScore})`);
      
      // Log framework selection with detailed data
      this.thinkingLogger?.logFrameworkSelection(
        results.frameworks[0],
        confidence,
        results.frameworks[0].relevanceScore
      );
      
      // Fetch additional chart data for the framework
      const additionalData = await this.fetchAdditionalChartData(
        results.frameworks[0],
        userId,
        astrouid,
        userChart,
        apiToken
      );
      
      return {
        success: true,
        framework: results.frameworks[0],
        confidence,
        additionalChartData: additionalData,
      };
    } catch (error) {
      console.error('[GET_BEST_FRAMEWORK] ❌ Error getting best framework:', error);
      
      // Log framework search error
      this.logSearchStep('framework_search', 'Framework Search Error', {
        error: error.message,
        errorType: error.constructor.name
      }, 'error', {
        fullError: error,
        searchContext: {
          question,
          astrouid,
          userId
        }
      });
      
      throw error;
    }
  }
  
  /**
   * Fetch additional chart data based on framework's chartsUsed field
  */
 async fetchAdditionalChartData(framework, userId,  astrouid,userChart, apiToken) {
   console.log("user id: ",userId);
   console.log(`[FETCH_CHART_DATA] 📊 Fetching additional chart data for framework: ${framework.title}`);
    console.log(`[FETCH_CHART_DATA] 🔍 Input parameters:`, {
      userId,
      astrouid,
      userChartExists: !!userChart,
      hasApiToken: !!apiToken,
      frameworkTitle: framework.title
    });

    // Log chart data fetch initiation
    this.logSearchStep('chart_data_fetch', 'Starting Chart Data Fetch', {
      frameworkTitle: framework.title,
      frameworkId: framework._id?.toString(),
      userId: userId?.toString(),
      hasApiToken: !!apiToken
    }, 'info', {
      frameworkDetails: {
        title: framework.title,
        category: framework.category,
        chartsUsed: framework.chartsUsed || []
      }
    });

    /**
     * Extracts chart types used from analysis steps and returns normalized list
     */
    function deriveChartsUsedFromSteps(framework) {
      const chartSet = new Set();

      // Chart mapping from aliases in steps to actual keys
      const chartAliasMapping = {
        'd1': 'd1',
        'd-1': 'd1',
        'd2': 'd2',
        'd-2': 'd2',
        'd3': 'd3',
        'd4': 'd4',
        'd7': 'd7',
        'd9': 'navamsa',
        'd-9': 'navamsa',
        'navamsa': 'navamsa',
        'd10': 'd10',
        'd12': 'd12',
        'd16': 'd16',
        'd20': 'd20',
        'd24': 'd24',
        'd27': 'd27',
        'd30': 'd30',
        'd40': 'd40',
        'd45': 'd45',
        'd60': 'd60',
        'transit': 'transit',
        'gochar': 'transit',
        'dasha': 'dasha',
        'vimshottari': 'dasha',
        'goodbad': 'good-bad-times',
        'hora': 'hora',
        'panchang': 'panchang'
      };

      for (const step of framework.analysisSteps) {
        const { chartsToExamine = [] } = step;

        for (const chart of chartsToExamine) {
          const key = chart.toLowerCase().trim();
          if (chartAliasMapping[key]) {
            chartSet.add(chartAliasMapping[key]);
          }
        }

        // Extra: if stepTitle or description mentions 'dasha' or 'transit'
        const text = `${step.stepTitle} ${step.description}`.toLowerCase();
        if (text.includes('dasha')) chartSet.add('dasha');
        if (text.includes('transit')) chartSet.add('transit');
      }

      return [...chartSet];
    }

    const additionalData = {};
    framework.chartsUsed = deriveChartsUsedFromSteps(framework);
    console.log(`[FETCH_CHART_DATA] 📋 Framework charts used:`, framework.chartsUsed);

    // Log derived charts
    this.logSearchStep('chart_data_fetch', 'Derived Required Charts', {
      totalCharts: framework.chartsUsed.length,
      chartTypes: framework.chartsUsed
    }, 'info', {
      chartDerivation: {
        fromFramework: framework.chartsUsed,
        analysisSteps: framework.analysisSteps || []
      }
    });

    if (!framework.chartsUsed || !Array.isArray(framework.chartsUsed) || !astrouid) {
      console.log(`[FETCH_CHART_DATA] ⚠️ Validation failed:`, {
        hasChartsUsed: !!framework.chartsUsed,
        isChartsArray: Array.isArray(framework.chartsUsed),
        hasAstrouid: !!astrouid
      });
      this.logSearchStep('chart_data_fetch', 'Chart Fetch Validation Failed', {
        hasChartsUsed: !!framework.chartsUsed,
        isChartsArray: Array.isArray(framework.chartsUsed),
        hasAstrouid: !!astrouid
      }, 'warning');
      return additionalData;
    }

    // Validate API token
    if (!apiToken) {
      console.error(`[FETCH_CHART_DATA] ❌ API token is missing`);
      return additionalData;
    }

    try {
      // Define chart API mapping
      const chartApiMapping = {
        'd1': 'birth-chart',
        'd2': 'charts/d2',
        'd3': 'charts/d3',
        'd4': 'charts/d4',
        'd7': 'charts/d7',
        'd9': 'charts/navamsa',
        'navamsa': 'charts/navamsa',
        'd10': 'charts/d10',
        'd12': 'charts/d12',
        'd16': 'charts/d16',
        'd20': 'charts/d20',
        'd24': 'charts/d24',
        'd27': 'charts/d27',
        'd30': 'charts/d30',
        'd40': 'charts/d40',
        'd45': 'charts/d45',
        'd60': 'charts/d60',
        'good-bad-times': 'good-bad-times',
        'panchang': 'panchang-data',
        'hora': 'current-hora-prediction',
        'transit': 'transit-data',
        'dasha': 'dasha-data',
      };

      // Default coordinates for timing-based charts
      const latitude = userChart?.location?.latitude || 28.5355;
      const longitude = userChart?.location?.longitude || 77.3910;

      console.log(`[FETCH_CHART_DATA] 🌍 Using coordinates:`, { latitude, longitude });

      // Validate coordinates
      if (isNaN(latitude) || isNaN(longitude)) {
        console.error(`[FETCH_CHART_DATA] ❌ Invalid coordinates:`, { latitude, longitude });
        return additionalData;
      }

      // Fetch customer details first
      // try {
      //   console.log(`[FETCH_CHART_DATA] 👤 Fetching customer details`);
      //   const customerDetails = await this.fetchCustomerDetails(astrouid, apiToken);
        
      //   additionalData['customerDetails'] = {
      //     label: 'Customer Information',
      //     data: customerDetails,
      //     fetchedAt: new Date().toISOString()
      //   };
        
      //   console.log(`[FETCH_CHART_DATA] ✅ Successfully fetched customer details`);
      // } catch (error) {
      //   console.error(`[FETCH_CHART_DATA] ⚠️ Failed to fetch customer details, continuing with chart data:`, error.message);
      // }

      // Fetch panchang details (always fetch, not dependent on chartsUsed)
      try {
        console.log(`[FETCH_CHART_DATA] 📅 Fetching panchang details`);
        const panchangDetails = await this.fetchPanchangDetails(latitude, longitude, apiToken);
        
        additionalData['panchangDetails'] = {
          label: 'Panchang Details',
          data: panchangDetails,
          fetchedAt: new Date().toISOString()
        };
        
        console.log(`[FETCH_CHART_DATA] ✅ Successfully fetched panchang details`);
      } catch (error) {
        console.error(`[FETCH_CHART_DATA] ⚠️ Failed to fetch panchang details, continuing with chart data:`, error.message);
      }

      // Fetch each required chart
      for (const chartType of framework.chartsUsed) {
        const normalizedChartType = chartType.toLowerCase().trim();
        const apiEndpoint = chartApiMapping[normalizedChartType];

        console.log(`[FETCH_CHART_DATA] 🔄 Processing chart type: ${chartType} (normalized: ${normalizedChartType})`);

        if (!apiEndpoint) {
          console.warn(`[FETCH_CHART_DATA] ⚠️ Unknown chart type: ${chartType}`);
          continue;
        }

        try {
          console.log(`[FETCH_CHART_DATA] 📡 Fetching ${chartType} data from ${apiEndpoint}`);

          let chartData;
          const startTime = Date.now();

          // Special handling for different chart types
          if (normalizedChartType === 'good-bad-times') {
            chartData = await this.fetchGoodBadTimes(latitude, longitude, apiToken);
          } else if (normalizedChartType === 'panchang') {
            chartData = await this.fetchPanchangData(latitude, longitude, apiToken);
          } else if (normalizedChartType === 'hora') {
            chartData = await this.fetchHoraData(latitude, longitude, apiToken);
          } else if (normalizedChartType === 'transit') {
            chartData = await this.fetchTransitData(userId, astrouid, latitude, longitude, apiToken);
          } else if (normalizedChartType === 'dasha') {
            chartData = await this.fetchDashaData(userId, astrouid, apiToken);
          } else {
            // Divisional charts
            chartData = await this.fetchDivisionalChart(userId, astrouid, apiEndpoint, latitude, longitude, apiToken);
          }

          if (chartData) {
            additionalData[chartType] = {
              label: this.getChartLabel(chartType),
              data: chartData,
              fetchedAt: new Date().toISOString()
            };
            this.thinkingLogger?.logChartDataFetch(chartType, chartData, true);
          
            additionalData[chartType] = {
              label: this.getChartLabel(chartType),
              data: chartData,
              fetchedAt: new Date().toISOString()
            };
            console.log(`[FETCH_CHART_DATA] ✅ Successfully fetched ${chartType} data`);
          } else {
            console.warn(`[FETCH_CHART_DATA] ⚠️ No data returned for ${chartType}`);
          }
        } catch (error) {
          this.thinkingLogger?.logChartDataFetch(chartType, null, false, error);
          console.error(`[FETCH_CHART_DATA] ❌ Error fetching ${chartType}:`, {
            message: error.message,
            status: error.response?.status,
            statusText: error.response?.statusText,
            data: error.response?.data,
            endpoint: apiEndpoint,
            requestData: this.getRequestDataForLogging(normalizedChartType, astrouid, latitude, longitude)
          });
          // Continue with other charts even if one fails
        }
      }

      // Log final chart data summary
      this.logSearchStep('chart_data_fetch', 'Chart Data Fetch Completed', {
        requestedCharts: framework.chartsUsed.length,
        successfulFetches: Object.keys(additionalData).length,
        fetchSuccessRate: `${((Object.keys(additionalData).length / framework.chartsUsed.length) * 100).toFixed(1)}%`
      }, 'success', {
        fetchSummary: {
          requested: framework.chartsUsed,
          successful: Object.keys(additionalData),
          failed: framework.chartsUsed.filter(chart => !additionalData[chart])
        }
      });

      console.log(`[FETCH_CHART_DATA] 📊 Fetched ${Object.keys(additionalData).length} additional charts out of ${framework.chartsUsed.length} requested`);
      return additionalData;

    } catch (error) {
      console.error('[FETCH_CHART_DATA] ❌ Error in fetchAdditionalChartData:', {
        message: error.message,
        stack: error.stack
      });
      return additionalData;
    }
  }

  /**
   * Helper method to get request data for logging (without sensitive info)
   */
  getRequestDataForLogging(chartType, astrouid, latitude, longitude) {
    const baseData = {
      chartType,
      astrouid: astrouid ? `${astrouid}` : 'missing',
      latitude,
      longitude
    };

    return baseData;
  }

  /**
   * Fetch good/bad times data
   */
  async fetchGoodBadTimes(latitude, longitude, apiToken) {
    console.log(`[FETCH_GOOD_BAD_TIMES] 📡 Making request with coords: ${latitude}, ${longitude}`);

    const requestData = {
      latitude,
      longitude,
      language: 'english'
    };

    console.log(`[FETCH_GOOD_BAD_TIMES] 📤 Request data:`, requestData);

    const response = await axios.post(`${process.env.ASTRO_API_BASE_URL}/api/good-bad-times`, requestData, {
      headers: {
        'Authorization': `Bearer ${apiToken}`,
        'Content-Type': 'application/json'
      }
    });

    console.log(`[FETCH_GOOD_BAD_TIMES] ✅ Response status: ${response.status}`);
    return response.data;
  }

  /**
   * Fetch panchang data
   */
  async fetchPanchangData(latitude, longitude, apiToken) {
    console.log(`[FETCH_PANCHANG_DATA] 📡 Making request with coords: ${latitude}, ${longitude}`);

    const requestData = {
      latitude,
      longitude,
      language: 'english'
    };

    console.log(`[FETCH_PANCHANG_DATA] 📤 Request data:`, requestData);

    const response = await axios.post(`${process.env.ASTRO_API_BASE_URL}/api/panchang-data`, requestData, {
      headers: {
        'Authorization': `Bearer ${apiToken}`,
        'Content-Type': 'application/json'
      }
    });

    console.log(`[FETCH_PANCHANG_DATA] ✅ Response status: ${response.status}`);
    return response.data;
  }

  /**
   * Fetch detailed panchang data (always fetched, not part of chartsUsed)
   */
  async fetchPanchangDetails(latitude, longitude, apiToken) {
    console.log(`[FETCH_PANCHANG_DETAILS] 📡 Making request with coords: ${latitude}, ${longitude}`);

    const requestData = {
      latitude,
      longitude,
      language: 'english'
    };

    console.log(`[FETCH_PANCHANG_DETAILS] 📤 Request data:`, requestData);

    try {
      const response = await axios.post(`${process.env.ASTRO_API_BASE_URL}/api/panchang-data`, requestData, {
        headers: {
          'Authorization': `Bearer ${apiToken}`,
          'Content-Type': 'application/json'
        }
      });

      console.log(`[FETCH_PANCHANG_DETAILS] ✅ Response status: ${response.status}`);
      
      // Extract the data from the response
      const panchangData = response.data?.data || response.data;
      
      console.log(`[FETCH_PANCHANG_DETAILS] 📊 Panchang details retrieved successfully`);
      
      return panchangData;
    } catch (error) {
      console.error(`[FETCH_PANCHANG_DETAILS] ❌ Error fetching panchang details:`, {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data
      });
      throw error;
    }
  }

  /**
   * Fetch hora data
   */
  async fetchHoraData(latitude, longitude, apiToken) {
    console.log(`[FETCH_HORA_DATA] 📡 Making request with coords: ${latitude}, ${longitude}`);

    const requestData = {
      latitude,
      longitude,
      language: 'english'
    };

    console.log(`[FETCH_HORA_DATA] 📤 Request data:`, requestData);

    const response = await axios.post(`${process.env.ASTRO_API_BASE_URL}/api/current-hora-prediction`, requestData, {
      headers: {
        'Authorization': `Bearer ${apiToken}`,
        'Content-Type': 'application/json'
      }
    });

    console.log(`[FETCH_HORA_DATA] ✅ Response status: ${response.status}`);
    return response.data;
  }

  /**
   * Fetch transit data
   */
  async fetchTransitData(userId, astrouid, latitude, longitude, apiToken) {
    console.log(`[FETCH_TRANSIT_DATA] 📡 Making request with astrouid: ${astrouid}, coords: ${latitude}, ${longitude}`);

    const requestData = {
      id: astrouid,
      latitude,
      longitude,
      language: 'english'
    };

    console.log(`[FETCH_TRANSIT_DATA] 📤 Request data:`, { ...requestData, id: `${astrouid}` });

    const response = await axios.post(`${process.env.ASTRO_API_BASE_URL}/api/transit-data`, requestData, {
      headers: {
        'Authorization': `Bearer ${apiToken}`,
        'Content-Type': 'application/json'
      }
    });

    console.log(`[FETCH_TRANSIT_DATA] ✅ Response status: ${response.status}`);
    return response.data;
  }

  /**
   * Fetch dasha data
   */
  async fetchDashaData(userId, astrouid, apiToken) {
    console.log(`[FETCH_DASHA_DATA] 📡 Making request with astrouid: ${astrouid}`);
    console.log(`[FETCH_DASHA_DATA] 🔗 API URL: ${process.env.ASTRO_API_BASE_URL}/api/dasha-data`);

    const requestData = {
      id: astrouid,
      language: 'english'
    };

    console.log(`[FETCH_DASHA_DATA] 📤 Request data:`, { ...requestData, id: `${astrouid}` });

    const response = await axios.post(`${process.env.ASTRO_API_BASE_URL}/api/dasha-data`, requestData, {
      headers: {
        'Authorization': `Bearer ${apiToken}`,
        'Content-Type': 'application/json'
      }
    });

    console.log(`[FETCH_DASHA_DATA] ✅ Response status: ${response.status}`);
    return response.data;
  }

  /**
   * Fetch customer details including age, dob, gender, and birth place
   */
  async fetchCustomerDetails(astrouid, apiToken) {
    console.log(`[FETCH_CUSTOMER_DETAILS] 📡 Making request with astrouid: ${astrouid}`);
    console.log(`[FETCH_CUSTOMER_DETAILS] 🔗 API URL: ${process.env.ASTRO_API_BASE_URL}/api/fetch-customer-details`);

    const requestData = {
      id: `${astrouid}`,
      language: 'english'
    };

    console.log(`[FETCH_CUSTOMER_DETAILS] 📤 Request data:`, requestData);

    try {
      const response = await axios.post(`${process.env.ASTRO_API_BASE_URL}/api/fetch-customer-details`, requestData, {
        headers: {
          'Authorization': `Bearer ${apiToken}`,
          'Content-Type': 'application/json'
        }
      });

      console.log(`[FETCH_CUSTOMER_DETAILS] ✅ Response status: ${response.status}`);
      
      // Calculate age from birth_date
      const birthDate = new Date(response.data.birth_date);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }

      const customerDetails = {
        name: response.data.name,
        email: response.data.email,
        gender: response.data.gender,
        birth_date: response.data.birth_date,
        birth_time: response.data.birth_time,
        birth_place: response.data.birth_place,
        age: age,
        latitude: response.data.latitude,
        longitude: response.data.longitude
      };

      console.log(`[FETCH_CUSTOMER_DETAILS] 👤 Customer details retrieved:`, {
        name: customerDetails.name,
        age: customerDetails.age,
        gender: customerDetails.gender,
        birth_place: customerDetails.birth_place
      });

      return customerDetails;
    } catch (error) {
      console.error(`[FETCH_CUSTOMER_DETAILS] ❌ Error fetching customer details:`, {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data
      });
      throw error;
    }
  }

  /**
   * Fetch divisional chart data - FIXED PARAMETER ORDER
   */
  async fetchDivisionalChart(userId, astrouid, apiEndpoint, latitude, longitude, apiToken) {
    console.log(`[FETCH_DIVISIONAL_CHART] 📡 Fetching divisional chart data for endpoint: ${process.env.ASTRO_API_BASE_URL}/api/${apiEndpoint}`);
    console.log(`[FETCH_DIVISIONAL_CHART] 🔍 Parameters:`, {
      userId,
      astrouid,
      apiEndpoint,
      latitude,
      longitude,
      hasApiToken: !!apiToken
    });

    // Validate required parameters
    if (!astrouid) {
      throw new Error('astrouid is required for divisional charts');
    }

    if (!latitude || !longitude || isNaN(latitude) || isNaN(longitude)) {
      throw new Error(`Invalid coordinates: latitude=${latitude}, longitude=${longitude}`);
    }

    const requestData = {
      id: astrouid,
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      language: 'english'
    };

    console.log(`[FETCH_DIVISIONAL_CHART] 📤 Request data:`, { ...requestData, id: `${astrouid}` });

    const response = await axios.post(`${process.env.ASTRO_API_BASE_URL}/api/${apiEndpoint}`, requestData, {
      headers: {
        'Authorization': `Bearer ${apiToken}`,
        'Content-Type': 'application/json'
      }
    });

    console.log(`[FETCH_DIVISIONAL_CHART] ✅ Response status: ${response.status} for ${apiEndpoint}`);
    return response.data;
  }

  /**
   * Get chart label for display
   */
  getChartLabel(chartType) {
    const labels = {
      'd1': 'Birth Chart (Rashi)',
      'd2': 'Hora Chart (D-2)',
      'd3': 'Drekkana Chart (D-3)',
      'd4': 'Chaturthamsa Chart (D-4)',
      'd7': 'Saptamsa Chart (D-7)',
      'd9': 'Navamsa Chart (D-9)',
      'navamsa': 'Navamsa Chart (D-9)',
      'd10': 'Dasamsa Chart (D-10)',
      'd12': 'Dwadasamsa Chart (D-12)',
      'd16': 'Shodasamsa Chart (D-16)',
      'd20': 'Vimsamsa Chart (D-20)',
      'd24': 'Chaturvimsamsa Chart (D-24)',
      'd27': 'Nakshatramsa Chart (D-27)',
      'd30': 'Trimsamsa Chart (D-30)',
      'd40': 'Khavedamsa Chart (D-40)',
      'd45': 'Akshavedamsa Chart (D-45)',
      'd60': 'Shashtyamsa Chart (D-60)',
      'good-bad-times': 'Auspicious & Inauspicious Times',
      'panchang': 'Panchang Data',
      'hora': 'Current Hora',
      'transit': 'Current Transits',
      'dasha': 'Dasha Periods',
    };
    return labels[chartType.toLowerCase()] || chartType;
  }

  /**
   * Get API token (implement based on your auth system)
   */
  getApiToken() {
    // Implement based on your authentication system
    return process.env.ASTRO_API_TOKEN || '';
  }

  // Add these methods to your SearchService class in searchService.js

  /**
   * Analyze category distribution of search results
   */
  analyzeCategoryDistribution(results) {
    return results.reduce((acc, result) => {
      const category = result.framework.category || 'uncategorized';
      acc[category] = (acc[category] || 0) + 1;
      return acc;
    }, {});
  }

  /**
   * Calculate topic confidence based on search results
   */
  calculateTopicConfidence(results, topic) {
    // Calculate confidence based on score distribution and topic relevance
    if (results.length === 0) return 0;
    
    const topScore = results[0]?.score || 0;
    const avgScore = results.reduce((sum, r) => sum + r.score, 0) / results.length;
    
    return {
      topScore,
      avgScore,
      confidence: topScore > 0.8 ? 'high' : topScore > 0.5 ? 'medium' : 'low'
    };
  }

  /**
   * Determine the topic from search results
   */
  determineTopic(results) {
    if (results.length === 0) {
      console.log(`[DETERMINE_TOPIC] No results found. Defaulting to 'general'`);
      return 'general';
    }

    const categoryCount = {};
    results.forEach(result => {
      const category = result.framework.category?.toLowerCase() || 'general';
      categoryCount[category] = (categoryCount[category] || 0) + result.score;
    });

    let topCategory = 'general';
    let topScore = 0;
    for (const [category, score] of Object.entries(categoryCount)) {
      if (score > topScore) {
        topScore = score;
        topCategory = category;
      }
    }

    const topicMapping = {
      'marriage': 'marriage',
      'marriage and relationships': 'marriage',
      'career': 'career',
      'profession': 'career',
      'health': 'health',
      'medical': 'health',
      'wealth': 'wealth',
      'finance': 'wealth',
      'education': 'education',
      'children': 'children',
      'spirituality': 'spirituality',
    };

    for (const [key, value] of Object.entries(topicMapping)) {
      if (topCategory.includes(key)) {
        console.log(`[DETERMINE_TOPIC] Category "${topCategory}" matched to topic "${value}"`);
        return value;
      }
    }

    console.log(`[DETERMINE_TOPIC] No topic match found. Returning top category: ${topCategory}`);
    return topCategory;
  }

  /**
   * Get frameworks relevant to user's chart configuration
   * @param {Object} userChart - User's birth chart details
   * @param {string} topic - Topic to filter by (optional)
   * @returns {Promise<Array>} - Relevant frameworks
   */
  async getFrameworksForUserChart(userChart, topic = null) {
    try {
      // Build a query based on user's chart
      const chartQuery = this.buildChartQuery(userChart);

      // Add topic to query if specified
      if (topic) {
        chartQuery.query = `${topic} ${chartQuery.query}`;
      }

      // Search with user chart filter
      const results = await vectorService.searchFrameworks(
        chartQuery.query,
        userChart,
        10 // Get more results for chart-specific search
      );

      // Additional filtering based on exact chart matches
      const filteredResults = results.filter(result => {
        const framework = result.framework;

        // Check if framework's astrological factors match user's chart
        if (framework.planetsInvolved?.length > 0 && userChart.planetPositions) {
          for (const planet of framework.planetsInvolved) {
            if (Object.keys(userChart.planetPositions).includes(planet)) {
              return true;
            }
          }
        }

        // Check for house relevance
        if (framework.housesInvolved?.length > 0 && userChart.significantHouses) {
          for (const house of framework.housesInvolved) {
            if (userChart.significantHouses.includes(house)) {
              return true;
            }
          }
        }

        return result.score > 0.01; // High general relevance
      });

      return filteredResults;
    } catch (error) {
      console.error('Error getting frameworks for user chart:', error);
      throw error;
    }
  }

  /**
   * Build a query string based on user's chart configuration
   * @param {Object} userChart - User's birth chart
   * @returns {Object} - Query object
   */
  buildChartQuery(userChart) {
    const queryParts = [];

    // Add planet positions
    if (userChart.planetPositions) {
      Object.entries(userChart.planetPositions).forEach(([planet, position]) => {
        queryParts.push(`${planet} in ${position.house} house`);
      });
    }

    // Add active yogas
    if (userChart.yogas?.length > 0) {
      queryParts.push(userChart.yogas.join(' '));
    }

    // Add current dasha
    if (userChart.currentDasha) {
      queryParts.push(`${userChart.currentDasha} dasha period`);
    }

    // Add ascendant
    if (userChart.ascendant) {
      queryParts.push(`${userChart.ascendant} ascendant`);
    }

    return {
      query: queryParts.join(' '),
      filters: {
        housesInvolved: userChart.significantHouses || [],
        planetsInvolved: Object.keys(userChart.planetPositions || {}),
      },
    };
  }
}

module.exports = new SearchService();