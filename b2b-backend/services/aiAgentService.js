const { AnalysisFramework, AstrologyRule, ChatSession } = require('../models');
const searchService = require('./searchService');
const dashaTimingService = require('./dashaTimingService');
const { getGeminiApiForAgent, getGeminiApiStream } = require('./llmService');
const { ThinkingProcessLogger, LogInterceptor } = require('./ThinkingProcessLogger');


class AIAgentService {

  constructor() {
    // Initialize thinking process logger
    this.thinkingLogger = new ThinkingProcessLogger();
    this.logInterceptor = new LogInterceptor(this.thinkingLogger);
  }

  /**
   * Optimize chart data for database storage
   * Only stores essential data needed for future reference
   */
  optimizeChartDataForStorage(additionalChartData, framework, userQuestion) {
    if (!additionalChartData || Object.keys(additionalChartData).length === 0) {
      return {};
    }

    console.log(`[AI_AGENT] Optimizing chart data for database storage`);

    const optimizedData = {};

    Object.entries(additionalChartData).forEach(([chartType, chartInfo]) => {
      const essentialData = this.extractEssentialChartData(chartType, chartInfo.data, framework, userQuestion);

      if (essentialData) {
        optimizedData[chartType] = {
          label: chartInfo.label,
          essential: essentialData,
          fetchedAt: chartInfo.fetchedAt,
          dataSize: 'optimized' // Flag to indicate this is optimized data
        };
      }
    });

    return optimizedData;
  }

  /**
   * Extract only essential data for storage
   */
  extractEssentialChartData(chartType, chartData, framework, userQuestion) {
    if (!chartData) return null;

    switch (chartType.toLowerCase()) {
      case 'd1':
      case 'birth-chart':
        return this.extractEssentialBirthChart(chartData, framework, userQuestion);

      case 'dasha':
        return this.extractEssentialDasha(chartData, framework, userQuestion);

      case 'transit':
        return this.extractEssentialTransit(chartData, framework, userQuestion);

      case 'navamsa':
      case 'd9':
        return this.extractEssentialNavamsa(chartData, framework, userQuestion);

      case 'good-bad-times':
        return this.extractEssentialGoodBadTimes(chartData, framework, userQuestion);

      case 'panchang':
        return this.extractEssentialPanchang(chartData, framework, userQuestion);

      case 'hora':
        return this.extractEssentialHora(chartData, framework, userQuestion);

      default:
        return this.extractEssentialDivisionalChart(chartData, framework, userQuestion);
    }
  }

  /**
   * Extract essential birth chart data for storage
   */
  extractEssentialBirthChart(chartData, framework, userQuestion) {
    if (!chartData.planets) return null;

    const relevantPlanets = this.getRelevantPlanets(framework, userQuestion);

    const essential = {
      ascendant: {
        sign: chartData.ascendant?.sign,
        position: Math.round((chartData.ascendant?.position || 0) * 100) / 100
      },
      planets: {}
    };

    // Store only relevant planets with minimal data
    chartData.planets.forEach(planet => {
      if (relevantPlanets.length === 0 || relevantPlanets.includes(planet.name.toLowerCase())) {
        essential.planets[planet.name] = {
          sign: planet.sign,
          house: planet.house,
          position: Math.round((planet.position || 0) * 100) / 100,
          nakshatra: planet.nakshatra
        };
      }
    });

    return essential;
  }

  /**
   * Extract essential dasha data for storage
   */
  extractEssentialDasha(chartData, framework, userQuestion) {
    if (!chartData.current_dasha) return null;

    const essential = {
      current: {
        mahadasha: chartData.current_dasha.mahadasha,
        antardasha: chartData.current_dasha.antardasha,
        pratyantardasha: chartData.current_dasha.pratyantardasha,
        start_date: chartData.current_dasha.start_date,
        end_date: chartData.current_dasha.end_date
      },
      upcoming: []
    };

    // Store next 2-3 periods only
    if (chartData.dasha_list && chartData.dasha_list.length > 0) {
      const currentMaha = chartData.dasha_list.find(d =>
        d.maha_dasha_planet === chartData.current_dasha.mahadasha
      );

      if (currentMaha && currentMaha.antar_dashas) {
        const currentAntarIndex = currentMaha.antar_dashas.findIndex(ad =>
          ad.antar_dasha_planet === chartData.current_dasha.antardasha
        );

        if (currentAntarIndex >= 0) {
          // Get next 2 periods
          const upcomingPeriods = currentMaha.antar_dashas
            .slice(currentAntarIndex + 1, currentAntarIndex + 3)
            .map(ad => ({
              mahadasha: chartData.current_dasha.mahadasha,
              antardasha: ad.antar_dasha_planet,
              start_date: ad.antar_start_date,
              end_date: ad.antar_end_date
            }));

          essential.upcoming = upcomingPeriods;
        }
      }
    }

    return essential;
  }

  /**
   * Extract essential transit data for storage
   */
  extractEssentialTransit(chartData, framework, userQuestion) {
    if (!chartData.transits) return null;

    const relevantPlanets = this.getRelevantPlanets(framework, userQuestion);
    const essential = {
      date: new Date().toISOString().split('T')[0], // Store date for reference
      positions: {}
    };

    Object.entries(chartData.transits).forEach(([planet, transitInfo]) => {
      if (relevantPlanets.length === 0 || relevantPlanets.includes(planet.toLowerCase())) {
        essential.positions[planet] = {
          sign: transitInfo.sign,
          house: transitInfo.house,
          position: Math.round((transitInfo.position || 0) * 100) / 100
        };
      }
    });

    return essential;
  }

  /**
   * Extract essential navamsa data for storage
   */
  extractEssentialNavamsa(chartData, framework, userQuestion) {
    if (!chartData.planets) return null;

    const relevantPlanets = this.getRelevantPlanets(framework, userQuestion);
    const essential = {
      planets: {}
    };

    chartData.planets.forEach(planet => {
      if (relevantPlanets.length === 0 || relevantPlanets.includes(planet.name.toLowerCase())) {
        essential.planets[planet.name] = {
          sign: planet.sign,
          house: planet.house
        };
      }
    });

    return essential;
  }

  /**
   * Extract essential good/bad times data for storage
   */
  extractEssentialGoodBadTimes(chartData, framework, userQuestion) {
    const essential = {
      date: new Date().toISOString().split('T')[0],
      auspicious: [],
      inauspicious: []
    };

    // Store only top 3 auspicious periods
    if (chartData.auspicious_periods && chartData.auspicious_periods.length > 0) {
      essential.auspicious = chartData.auspicious_periods
        .slice(0, 3)
        .map(period => ({
          start_time: period.start_time,
          end_time: period.end_time,
          activity: period.activity
        }));
    }

    // Store only top 2 inauspicious periods
    if (chartData.inauspicious_periods && chartData.inauspicious_periods.length > 0) {
      essential.inauspicious = chartData.inauspicious_periods
        .slice(0, 2)
        .map(period => ({
          start_time: period.start_time,
          end_time: period.end_time,
          reason: period.reason
        }));
    }

    return essential;
  }

  /**
   * Extract essential panchang data for storage
   */
  extractEssentialPanchang(chartData, framework, userQuestion) {
    return {
      date: new Date().toISOString().split('T')[0],
      tithi: chartData.tithi?.name,
      nakshatra: chartData.nakshatra?.name,
      yoga: chartData.yoga?.name,
      karana: chartData.karana?.name,
      weekday: chartData.weekday
    };
  }

  /**
   * Extract essential hora data for storage
   */
  extractEssentialHora(chartData, framework, userQuestion) {
    return {
      time: new Date().toISOString(),
      planet: chartData.current_hora?.planet,
      effect: chartData.current_hora?.effect,
      duration: chartData.current_hora?.duration
    };
  }

  /**
   * Extract essential divisional chart data for storage
   */
  extractEssentialDivisionalChart(chartData, framework, userQuestion) {
    if (!chartData.planets) return null;

    const relevantPlanets = this.getRelevantPlanets(framework, userQuestion);
    const essential = {
      planets: {}
    };

    // Store only top 5 relevant planets
    const planetsToStore = chartData.planets
      .filter(planet => relevantPlanets.length === 0 || relevantPlanets.includes(planet.name.toLowerCase()))
      .slice(0, 5);

    planetsToStore.forEach(planet => {
      essential.planets[planet.name] = {
        sign: planet.sign,
        house: planet.house
      };
    });

    return essential;
  }

  // Update the processUserMessage method to use optimized storage
  // Enhanced processUserMessage method with detailed logging
  async processUserMessage(params) {
    const {
      userId,
      astrouid,
      sessionId,
      message,
      agentType = 'general',
      userChart = null,
      apitoken = null
    } = params;

    // Generate unique message ID for tracking
    const messageId = `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    let session;
    let actualSessionId = sessionId;

    try {
      // Handle session first, before starting thinking process
      if (sessionId) {
        session = await ChatSession.findById(sessionId);
        if (!session || session.userId.toString() !== userId.toString()) {
          console.warn(`[AI_AGENT] Invalid session for user ${userId}`);
          throw new Error('Invalid session');
        }
        console.log(`[AI_AGENT] Found existing session: ${sessionId}`);
        actualSessionId = sessionId;
      } else {
        session = await this.createNewSession(userId, agentType, userChart, message);
        console.log(`[AI_AGENT] Created new session: ${session._id}`);
        actualSessionId = session._id;
      }

      // NOW start thinking process logging with valid sessionId
      this.thinkingLogger.startProcess(actualSessionId, messageId, message, agentType);
      this.logInterceptor.startInterception();

      await session.addMessage('user', message);
      console.log(`[AI_AGENT] Added user message to session`);

      const frameworkResult = await searchService.getBestFramework(
        message,
        astrouid,
        userChart,
        userId,
        apitoken,
        agentType
      );
      console.log(`[AI_AGENT] Framework search result:`, frameworkResult);

      if (!frameworkResult.success) {
        console.log(`[AI_AGENT] No framework found, falling back to general response`);

        this.thinkingLogger.logStep('fallback_response', 'Generating Fallback Response', {
          reason: 'No suitable framework found'
        }, 'warning', [], {
          fallbackContext: {
            originalMessage: message,
            searchAttempted: true,
            fallbackReason: 'No frameworks met minimum threshold',
            frameworkSearchResult: frameworkResult
          }
        });

        const response = await this.generateGeneralResponse(message, session);
        await session.addMessage('assistant', response, {
          agentType,
          confidence: 'low'
        });

        // Complete thinking process
        const thinkingProcessId = await this.thinkingLogger.completeProcess(response, true);
        this.logInterceptor.stopInterception();

        return {
          success: true,
          response,
          sessionId: session._id,
          frameworkUsed: null,
          confidence: 'low',
          processedResponse: response,
          thinkingProcessId
        };
      }

      // Enhanced framework loading with detailed logging
      this.thinkingLogger.logStep('framework_loading', 'Loading Framework and Rules', {
        frameworkId: frameworkResult.framework._id.toString(),
        frameworkTitle: frameworkResult.framework.title,
        confidence: frameworkResult.confidence,
        chartDataAvailable: Object.keys(frameworkResult.additionalChartData || {}).length
      }, 'success', [], {
        selectedFramework: frameworkResult.framework,
        frameworkDetails: {
          fullFramework: frameworkResult.framework,
          selectionScore: frameworkResult.framework.relevanceScore,
          analysisStepsCount: frameworkResult.framework.analysisSteps?.length || 0,
          chartsRequired: frameworkResult.framework.chartsUsed || []
        },
        chartDataFetched: frameworkResult.additionalChartData
      });

      const framework = await AnalysisFramework.findById(frameworkResult.framework._id)
        .populate({
          path: 'analysisSteps.rulesToApplyRef',
          model: 'AstrologyRule'
        })
        .lean();
      console.log(`[AI_AGENT] Loaded framework: ${framework.title}`);

      const allRules = this.extractRulesFromFramework(framework);
      console.log(`[AI_AGENT] Extracted ${allRules.length} unique rules`);

      // Enhanced rule extraction logging
      this.thinkingLogger.logStep('rule_extraction', 'Extracted Astrological Rules', {
        totalRules: allRules.length,
        frameworkSteps: framework.analysisSteps?.length || 0,
        ruleCategories: [...new Set(allRules.map(r => r.category))]
      }, 'info', [], {
        extractedRules: allRules,
        ruleAnalysis: {
          byCategory: allRules.reduce((acc, rule) => {
            acc[rule.category] = (acc[rule.category] || 0) + 1;
            return acc;
          }, {}),
          complexityLevels: allRules.map(r => ({
            id: r._id,
            category: r.category,
            condition: r.conditionDescription?.substring(0, 100),
            effect: r.effectDescription?.substring(0, 100)
          }))
        }
      });

      // Enhanced detailed analysis logging
      this.thinkingLogger.logStep('detailed_analysis', 'Generating Detailed Analysis', {
        chartDataTypes: Object.keys(frameworkResult.additionalChartData || {}),
        promptPreparation: 'Building comprehensive analysis prompt...',
        rulesCount: allRules.length
      }, 'info', [], {
        analysisContext: {
          framework: framework,
          rules: allRules,
          userChart: userChart,
          sessionHistory: session.messages.map(m => ({
            role: m.role,
            content: m.content.substring(0, 200),
            timestamp: m.timestamp
          })),
          chartData: frameworkResult.additionalChartData
        }
      });

      // Build prompt and log it
      const detailedPrompt = this.buildFrameworkPrompt({
        userQuestion: message,
        framework,
        rules: allRules,
        agentType,
        userChart,
        sessionHistory: session.messages,
        additionalChartData: frameworkResult.additionalChartData
      });

      const detailedResponse = await this.generateFrameworkBasedResponse({
        prompt: detailedPrompt,
      });

      console.log(`[AI_AGENT] Generated detailed response via Gemini API`);

      // Log LLM interaction with complete prompt
      this.thinkingLogger.logLLMInteraction(
        'Detailed Analysis',
        detailedPrompt,
        detailedResponse,
        'gemini-2.0-flash',
        { temperature: 0.7, maxOutputTokens: 3000 }
      );

      if (this.thinkingLogger.steps.length > 0) {
        // Find the last LLM step (compatible with older Node.js versions)
        const llmSteps = this.thinkingLogger.steps.filter(step => step.stepType === 'llm_processing');
        const lastLLMStep = llmSteps[llmSteps.length - 2];  //second last step is the LLM interaction because of generateFrameworkBasedResponse call

        if (lastLLMStep && lastLLMStep.detailedData) {
          lastLLMStep.detailedData.fullResponse = detailedResponse;

          // Ensure interactionMetadata exists before setting properties
          if (!lastLLMStep.detailedData.interactionMetadata) {
            lastLLMStep.detailedData.interactionMetadata = {};
          }

          lastLLMStep.detailedData.interactionMetadata.responseGenerated = true;
          lastLLMStep.detailedData.interactionMetadata.responseLength = detailedResponse?.length || 0;
        }
      }

      const processedResponse = await this.generateProcessedResponse(
        message,
        detailedResponse,
        agentType,
        framework.title
      );

      console.log(`[AI_AGENT] Generated processed response for user display`);

      // Log processed response
      this.thinkingLogger.logStep('processed_response', 'Generated User-Friendly Response', {
        processedLength: processedResponse?.length || 0,
        compressionRatio: detailedResponse ? (processedResponse.length / detailedResponse.length * 100).toFixed(1) + '%' : 'N/A'
      }, 'success', [], {
        fullProcessedResponse: processedResponse,
        comparisonAnalysis: {
          originalLength: detailedResponse?.length || 0,
          processedLength: processedResponse?.length || 0,
          keyDifferences: 'User-friendly language, structured format, actionable insights'
        }
      });

      // Enhanced timing analysis (if applicable)
      let finalResponse = processedResponse;
      let timingAnalysis = null;

      // Not using anymore
      // if (agentType === 'marriage' && this.isMarriageTimingQuery(message)) {
      //   console.log(`[AI_AGENT] Starting marriage timing analysis (Stage 3)`);

      //   this.thinkingLogger.logStep('timing_analysis', 'Marriage Timing Analysis', {
      //     hasDashaData: !!(frameworkResult.additionalChartData?.dasha?.data),
      //     query: message,
      //     analysisType: 'marriage_timing'
      //   }, 'info', [], {
      //     timingContext: {
      //       originalQuery: message,
      //       dashaData: frameworkResult.additionalChartData?.dasha?.data,
      //       userChart: userChart,
      //       baseResponse: processedResponse
      //     }
      //   });

      //   const dashaData = frameworkResult.additionalChartData?.dasha?.data;

      //   if (dashaData) {
      //     try {
      //       timingAnalysis = await dashaTimingService.processMarriageTiming(
      //         processedResponse,
      //         dashaData,
      //         userChart,
      //         message
      //       );

      //       if (timingAnalysis.success) {
      //         finalResponse = timingAnalysis.timingResponse;
      //         console.log(`[AI_AGENT] ✅ Enhanced response with specific marriage timing`);

      //         this.thinkingLogger.logSubstep('timing_analysis', 'Timing Enhancement Applied', {
      //           originalLength: processedResponse.length,
      //           enhancedLength: finalResponse.length,
      //           enhancementType: 'marriage_timing'
      //         }, 'success');
      //       } else {
      //         console.log(`[AI_AGENT] ⚠️ Timing analysis failed, using original response`);
      //         this.thinkingLogger.logSubstep('timing_analysis', 'Timing Enhancement Failed', {
      //           reason: 'Analysis unsuccessful'
      //         }, 'warning');
      //       }
      //     } catch (error) {
      //       console.error(`[AI_AGENT] ❌ Error in marriage timing analysis:`, error);
      //       this.thinkingLogger.logSubstep('timing_analysis', 'Timing Analysis Error', {
      //         error: error.message
      //       }, 'error');
      //     }
      //   } else {
      //     console.log(`[AI_AGENT] ⚠️ No dasha data available for timing analysis`);
      //     this.thinkingLogger.logSubstep('timing_analysis', 'No Dasha Data Available', {}, 'warning');
      //   }
      // }

      // Enhanced data optimization logging

      const optimizedChartData = this.optimizeChartDataForStorage(
        frameworkResult.additionalChartData,
        framework,
        message
      );

      // Log optimization results
      this.thinkingLogger.logStep('data_optimization', 'Chart Data Optimization Completed', {
        originalSize: JSON.stringify(frameworkResult.additionalChartData || {}).length,
        optimizedSize: JSON.stringify(optimizedChartData).length,
        compressionRatio: `${(((JSON.stringify(frameworkResult.additionalChartData || {}).length - JSON.stringify(optimizedChartData).length) / JSON.stringify(frameworkResult.additionalChartData || {}).length) * 100).toFixed(1)}%`,
        spaceSaved: JSON.stringify(frameworkResult.additionalChartData || {}).length - JSON.stringify(optimizedChartData).length
      }, 'success', [], {
        optimizedChartData: optimizedChartData
      });

      // Save the detailed response with optimized metadata
      await session.addMessage('assistant', detailedResponse, {
        frameworkUsed: framework._id,
        confidence: frameworkResult.confidence,
        rulesApplied: allRules.map(r => r._id),
        agentType,
        processedResponse: finalResponse,
        additionalChartData: optimizedChartData,
        timingAnalysis: timingAnalysis?.processingSteps || null,
        thinkingProcessId: messageId,
        processingSteps: {
          frameworkAnalysis: true,
          chartDataFetched: Object.keys(frameworkResult.additionalChartData || {}).length,
          responseProcessed: true,
          timingAnalysisPerformed: !!timingAnalysis?.success,
          dataOptimized: true
        }
      });

      // Update session context with optimized data
      session.context.currentFramework = framework._id;
      session.context.appliedRules = allRules.map(r => r._id);
      session.context.additionalChartData = optimizedChartData;

      // Mark session as eligible for report generation if this is the first response
      const userMessageCount = session.messages.filter(msg => msg.role === 'user').length;
      if (userMessageCount === 1) {
        session.context.reportEligible = true;
        console.log(`[AI_AGENT] Session marked as report eligible - first question answered`);
      }

      await session.save();

      console.log(`[AI_AGENT] Session context updated and saved with optimized data`);

      // Complete thinking process and save to database
      const thinkingProcessId = await this.thinkingLogger.completeProcess(finalResponse, true);
      this.logInterceptor.stopInterception();

      return {
        success: true,
        response: finalResponse,
        detailedResponse: detailedResponse,
        sessionId: session._id,
        frameworkUsed: framework.title,
        confidence: frameworkResult.confidence,
        rulesApplied: allRules.length,
        additionalChartData: frameworkResult.additionalChartData,
        processingTime: this.calculateProcessingTime(),
        timingAnalysis: timingAnalysis?.processingSteps || null,
        thinkingProcessId: messageId,
      };

    } catch (error) {
      console.error('[AI_AGENT] Error processing user message:', error);

      // Complete thinking process with error
      await this.thinkingLogger.completeProcess(null, false, error);
      this.logInterceptor.stopInterception();

      throw error;
    }
  }

  /**
   * Process user message and stream the final, user-friendly response back.
   * This function now performs a two-step analysis internally before streaming.
   */
  async* processUserMessageStream(params) {
    const {
      userId,
      astrouid,
      sessionId: existingSessionId,
      message,
      agentType = 'general',
      userChart = null,
      apitoken = null
    } = params;

    // Generate unique message ID for tracking
    const messageId = `planA_msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    let session;
    let framework;
    let allRules = [];
    let frameworkResult;
    let actualSessionId = existingSessionId;

    try {
      // --- Stage 1: Initial Analysis & Session Setup ---
      if (existingSessionId) {
        session = await ChatSession.findById(existingSessionId);
        actualSessionId = existingSessionId;
      } else {
        session = await this.createNewSession(userId, agentType, userChart, message);
        actualSessionId = session._id;
      }

      // Start thinking process logging with valid sessionId
      this.thinkingLogger.startProcess(actualSessionId, messageId, message, agentType);
      this.logInterceptor.startInterception();

      
      await session.addMessage('user', message);
      console.log(`[PLAN_A] Added user message to session`);

      // Enhanced stream initialization logging
      this.thinkingLogger.logStep('plan_a_init', 'Initializing Plan A', {
        userId: userId.toString(),
        agentType,
        hasExistingSession: !!existingSessionId,
        actualSessionId: actualSessionId.toString(),
        messageLength: message.length
      }, 'info', [], {
        streamContext: {
          fullMessage: message,
          userChart: userChart,
          streamingMode: true,
          sessionDetails: {
            sessionId: actualSessionId,
            userId,
            agentType
          }
        }
      });

      const frameworkResult = await this.getBestFramework(message, astrouid, userChart, userId, apitoken, agentType);

            // Enhanced framework loading with detailed logging
      this.thinkingLogger.logStep('framework_loading', 'Loading Framework and Rules', {
        frameworkId: frameworkResult.framework._id.toString(),
        frameworkTitle: frameworkResult.framework.title,
        confidence: frameworkResult.confidence,
        chartDataAvailable: Object.keys(frameworkResult.additionalChartData || {}).length
      }, 'success', [], {
        selectedFramework: frameworkResult.framework,
        frameworkDetails: {
          fullFramework: frameworkResult.framework,
          selectionScore: frameworkResult.framework.relevanceScore,
          analysisStepsCount: frameworkResult.framework.analysisSteps?.length || 0,
          chartsRequired: frameworkResult.framework.chartsUsed || []
        },
        chartDataFetched: frameworkResult.additionalChartData
      });

      if (frameworkResult.success) {
        framework = await AnalysisFramework.findById(frameworkResult.framework._id).populate('analysisSteps.rulesToApplyRef').lean();
        allRules = this.extractRulesFromFramework(framework);

      } else {
        framework = null;

        // Log framework search failure
        this.thinkingLogger.logStep('framework_search', 'No Suitable Framework Found', {
          reason: 'No frameworks met minimum threshold',
          fallbackMode: true
        }, 'warning', [], {
          searchFailure: {
            query: message,
            searchAttempted: true,
            result: frameworkResult
          }
        });
      }

      // Enhanced rule extraction logging
      this.thinkingLogger.logStep('rule_extraction', 'Extracted Astrological Rules', {
        totalRules: allRules.length,
        frameworkSteps: framework.analysisSteps?.length || 0,
        ruleCategories: [...new Set(allRules.map(r => r.category))]
      }, 'info', [], {
        extractedRules: allRules,
        ruleAnalysis: {
          byCategory: allRules.reduce((acc, rule) => {
            acc[rule.category] = (acc[rule.category] || 0) + 1;
            return acc;
          }, {}),
          complexityLevels: allRules.map(r => ({
            id: r._id,
            category: r.category,
            condition: r.conditionDescription?.substring(0, 100),
            effect: r.effectDescription?.substring(0, 100)
          }))
        }
      });

      // --- Stage 2: Yield Initial Metadata ---
      const initialMetadata = {
        type: 'metadata',
        sessionId: session._id,
        sessionTitle: session.title,
        frameworkUsed: framework ? framework.title : null,
        confidence: frameworkResult.success ? frameworkResult.confidence : 'low',
        rulesApplied: allRules.length,
        processingTime: this.calculateProcessingTime(),
        thinkingProcessId: messageId
      };
      yield initialMetadata;

      // --- Stage 3: Generate Detailed Internal Response (Non-Streaming) ---
      console.log('[AI_AGENT_STREAM] Generating internal detailed response...');

      this.thinkingLogger.logStep('stream_detailed_analysis', 'Generating Detailed Analysis', {
        frameworkFound: !!framework,
        rulesCount: allRules.length,
        chartDataAvailable: frameworkResult.success ? Object.keys(frameworkResult.additionalChartData || {}).length : 0,
        businessPlan: 'A'
      }, 'info', [], {
        analysisContext: {
          framework: framework,
          rules: allRules,
          userChart: userChart,
          sessionHistory: session.messages.map(m => ({
            role: m.role,
            content: m.content.substring(0, 200),
            timestamp: m.timestamp
          })),
          chartData: frameworkResult.success ? frameworkResult.additionalChartData : null
        }
      });

      const detailedPrompt = this.buildFrameworkPrompt({
        userQuestion: message,
        framework,
        rules: allRules,
        agentType,
        userChart,
        sessionHistory: session.messages,
        additionalChartData: frameworkResult.success ? frameworkResult.additionalChartData : null
      });

      const detailedResponse = await this.generateFrameworkBasedResponse({
        prompt: detailedPrompt,
      });
      console.log('[AI_AGENT_STREAM] Internal response generated. Now preparing user-facing stream.');

      // Log detailed LLM interaction
      this.thinkingLogger.logLLMInteraction(
        'Plan A Detailed Analysis',
        detailedPrompt,
        detailedResponse,
        'gemini-2.0-flash',
        { temperature: 0.7, maxOutputTokens: 3000 }
      );

      if (this.thinkingLogger.steps.length > 0) {
        // Find the last LLM step (compatible with older Node.js versions)
        const llmSteps = this.thinkingLogger.steps.filter(step => step.stepType === 'llm_processing');
        const lastLLMStep = llmSteps[llmSteps.length - 1];

        if (lastLLMStep && lastLLMStep.detailedData) {
          lastLLMStep.detailedData.fullResponse = detailedResponse;

          // Ensure interactionMetadata exists before setting properties
          if (!lastLLMStep.detailedData.interactionMetadata) {
            lastLLMStep.detailedData.interactionMetadata = {};
          }

          lastLLMStep.detailedData.interactionMetadata.responseGenerated = true;
          lastLLMStep.detailedData.interactionMetadata.responseLength = detailedResponse?.length || 0;
        }
      }

      const callGeminiApiStream = getGeminiApiStream();
      const processedPrompt = this.buildProcessedResponsePrompt(
        message,
        detailedResponse,
        agentType,
        framework ? framework.title : 'General Inquiry'
      );

      // Log the streaming LLM interaction
      this.thinkingLogger.logLLMInteraction(
        'Stream User Response',
        processedPrompt,
        null,
        'gemini-2.0-flash',
        { temperature: 0.7, maxOutputTokens: 1000 }
      );

      const stream = callGeminiApiStream(processedPrompt);
      let finalProcessedResponse = "";
      for await (const chunk of stream) {
        yield { type: 'chunk', content: chunk };
        finalProcessedResponse += chunk;
      }

      // Update streaming LLM interaction with final response
      if (this.thinkingLogger.steps.length > 0) {
        const lastLLMStep = this.thinkingLogger.steps.findLast(step =>
          step.stepType === 'llm_processing' && step.title.includes('Stream User Response')
        );
        if (lastLLMStep && lastLLMStep.detailedData) {
          lastLLMStep.detailedData.fullResponse = finalProcessedResponse;
          lastLLMStep.detailedData.interactionMetadata.responseGenerated = true;
          lastLLMStep.detailedData.interactionMetadata.responseLength = finalProcessedResponse?.length || 0;
        }
      }

      // --- Stage 5: Post-Stream Database Save ---
      if (!finalProcessedResponse.trim()) {
        console.warn("[AI_AGENT_STREAM] Stream produced an empty processed response.");
        finalProcessedResponse = "I apologize, but I couldn't generate a response at this moment. Please try again.";
      }

      this.thinkingLogger.logStep('stream_completion', 'Finalizing Stream Process', {
        finalResponseLength: finalProcessedResponse.length,
        success: true,
        streamingCompleted: true
      }, 'success', [], {
        completionDetails: {
          finalResponse: finalProcessedResponse,
          processingStages: 4,
          dataOptimized: true,
          sessionUpdated: true
        }
      });

      // Enhanced data optimization logging
      this.thinkingLogger.logStep('data_optimization', 'Optimizing Chart Data for Storage', {
        originalDataSize: JSON.stringify(frameworkResult.success ? frameworkResult.additionalChartData : {}).length,
        chartTypes: frameworkResult.success ? Object.keys(frameworkResult.additionalChartData || {}) : [],
        optimizationType: 'essential_data_extraction'
      }, 'info', []);

      const optimizedChartData = this.optimizeChartDataForStorage(
        frameworkResult.success ? frameworkResult.additionalChartData : {},
        framework,
        message
      );

      // Log optimization results
      const originalSize = JSON.stringify(frameworkResult.success ? frameworkResult.additionalChartData : {}).length;
      const optimizedSize = JSON.stringify(optimizedChartData).length;

      this.thinkingLogger.logStep('data_optimization', 'Chart Data Optimization Completed', {
        originalSize,
        optimizedSize,
        compressionRatio: originalSize > 0 ? `${(((originalSize - optimizedSize) / originalSize) * 100).toFixed(1)}%` : '0%',
        spaceSaved: originalSize - optimizedSize
      }, 'success', [], {
        optimizationComparison: {
          before: frameworkResult.success ? frameworkResult.additionalChartData : {},
          after: optimizedChartData,
          optimizationMethod: 'essential_data_extraction'
        }
      });

      await session.addMessage('assistant', detailedResponse, {
        frameworkUsed: framework ? framework._id : null,
        confidence: frameworkResult.success ? frameworkResult.confidence : 'low',
        rulesApplied: allRules.map(r => r._id),
        agentType,
        processedResponse: finalProcessedResponse,
        additionalChartData: optimizedChartData,
        thinkingProcessId: messageId,
        sessionId: actualSessionId,
        processingSteps: {
          dataOptimized: true,
          streamingMode: true,
          frameworkAnalysis: !!framework,
          chartDataFetched: frameworkResult.success ? Object.keys(frameworkResult.additionalChartData || {}).length : 0
        }
      });

      session.context.currentFramework = framework ? framework._id : null;
      await session.save();

      // Complete thinking process
      const thinkingProcessId = await this.thinkingLogger.completeProcess(finalProcessedResponse, true);
      this.logInterceptor.stopInterception();

      console.log(`[AI_AGENT_STREAM] Successfully streamed and saved response for session ${session._id}`);

    } catch (error) {
      console.error('[AI_AGENT_STREAM] Error processing user message stream:', error);

      // Enhanced error logging
      this.thinkingLogger.logStep('stream_error', 'Stream Processing Error', {
        error: error.message,
        errorType: error.constructor.name,
        stage: 'streaming'
      }, 'error', [], {
        errorDetails: {
          fullError: error,
          stack: error.stack,
          context: {
            message,
            agentType,
            sessionId: actualSessionId,
            frameworkFound: !!framework
          }
        }
      });

      // Complete thinking process with error
      await this.thinkingLogger.completeProcess(null, false, error);
      this.logInterceptor.stopInterception();

      yield { type: 'error', content: 'An error occurred while processing your request.' };
    }
  }

  /**
   * Helper function to build the prompt for the processed (user-friendly) response.
   */
  buildProcessedResponsePrompt(originalQuestion, detailedResponse, agentType, frameworkTitle) {
    return `You are an expert astrologer who needs to create a crisp, engaging, and user-friendly response based on a detailed astrological analysis.

ORIGINAL USER QUESTION: ${originalQuestion}

DETAILED ANALYSIS (INTERNAL):
${detailedResponse}

FRAMEWORK USED: ${frameworkTitle}

Your task is to create a response that is:
1. Concise but comprehensive (3-4 paragraphs maximum)
2. Easy to understand for non-astrologers
3. Engaging and conversational
4. Focuses on practical insights and actionable advice
5. Maintains the accuracy of the detailed analysis
6. Uses warm, encouraging tone
7. **Uses markdown formatting for structure and emphasis**

FORMATTING REQUIREMENTS:
- Use **bold text** (double asterisks) for key insights, important terms, and headings
- Use *italic text* (single asterisks) for emphasis on specific points
- Structure your response with clear sections using **bold headings** when appropriate
- Use bullet points with asterisks (*) for lists and recommendations
- Ensure markdown formatting enhances readability and highlights critical information

Guidelines:
- Start with a direct answer to their question
- Use **bold formatting** for the main answer/conclusion
- Explain the key insights in simple terms with *emphasis* on important concepts
- Include 2-3 most important practical recommendations using **bold** for action items
- Structure recommendations as:
  * **Recommendation 1:** Description with *key points*
  * **Recommendation 2:** Description with *emphasis*
- End warmly with encouragement
- Avoid technical jargon
- Use "Namaste" as a greeting if appropriate
- Make it feel personal and caring

EXAMPLE STRUCTURE:
**Main Insight:** Your key finding in bold
*Supporting details* with emphasis on important aspects
**Recommendations:**
* **Action 1:** Specific guidance with *timing emphasis*
* **Action 2:** Practical advice with *important notes*
**Conclusion:** Encouraging closing with *uplifting emphasis*

Create a response that would make the user feel guided and understood while using markdown formatting for better visual structure.`;
  }


  /**
   * Method to retrieve and expand stored chart data if needed
   * This can be used when you need the full data for analysis
   */
  async getExpandedChartData(sessionId, messageIndex, chartType) {
    try {
      const session = await ChatSession.findById(sessionId);
      if (!session) {
        throw new Error('Session not found');
      }

      const message = session.messages[messageIndex];
      if (!message || message.role !== 'assistant') {
        throw new Error('Message not found or not an assistant message');
      }

      const storedChartData = message.metadata?.additionalChartData?.[chartType];

      if (!storedChartData) {
        throw new Error('Chart data not found');
      }

      // If it's optimized data, we return what we have
      if (storedChartData.dataSize === 'optimized') {
        return {
          type: 'optimized',
          data: storedChartData.essential,
          label: storedChartData.label,
          fetchedAt: storedChartData.fetchedAt
        };
      }

      // If it's full data (older entries), return as is
      return {
        type: 'full',
        data: storedChartData.data || storedChartData,
        label: storedChartData.label,
        fetchedAt: storedChartData.fetchedAt
      };

    } catch (error) {
      console.error('[AI_AGENT] Error getting expanded chart data:', error);
      throw error;
    }
  }

  /**
   * Calculate storage savings from optimization
   */
  calculateStorageSavings(originalData, optimizedData) {
    const originalSize = JSON.stringify(originalData).length;
    const optimizedSize = JSON.stringify(optimizedData).length;
    const savings = originalSize - optimizedSize;
    const savingsPercentage = Math.round((savings / originalSize) * 100);

    console.log(`[AI_AGENT] Storage optimization: ${originalSize} → ${optimizedSize} characters (${savingsPercentage}% reduction)`);

    return {
      originalSize,
      optimizedSize,
      savings,
      savingsPercentage
    };
  }

  /**
   * Check if the query is asking about marriage timing
   */
  isMarriageTimingQuery(message) {
    const timingKeywords = [
      'when will i get married',
      'when will i marry',
      'marriage timing',
      'when is my marriage',
      'marriage date',
      'when will my marriage happen',
      'marriage time',
      'when will marriage occur',
      'marriage period',
      'when will i be married'
    ];

    const messageText = message.toLowerCase().trim();
    return timingKeywords.some(keyword => messageText.includes(keyword));
  }

  async createNewSession(userId, agentType, userChart, firstMessage) {
    console.log(`[AI_AGENT] Creating new session for user ${userId} with agentType: ${agentType}`);

    // Generate session title based on first message
    const sessionTitle = await this.generateSessionTitle(firstMessage, agentType);

    const session = new ChatSession({
      userId,
      agentType,
      title: sessionTitle,
      context: { userChart }
    });

    await session.addMessage('system', this.getWelcomeMessage(agentType), { agentType });

    return session;
  }

  /**
   * Generate a session title based on the first user message
   */
  async generateSessionTitle(message, agentType) {
    try {
      const prompt = `Generate a short, descriptive title (max 6 words) for an astrology chat session based on this user question: "${message}"

      The session is with a ${agentType} astrology advisor.
      
      Examples:
      - "When will I get married?" → "Marriage Timing Consultation"
      - "What career suits me?" → "Career Guidance Session"
      - "Will I have children?" → "Children & Family Planning"
      - "Health problems in chart?" → "Health Analysis Session"
      
      Return only the title, nothing else.`;

      const callGeminiApi = getGeminiApiForAgent();
      const title = await callGeminiApi(prompt, {
        temperature: 0.3,
        maxOutputTokens: 50
      });

      return title.trim().replace(/['"]/g, '') || `${agentType} Consultation`;
    } catch (error) {
      console.error('[AI_AGENT] Error generating session title:', error);
      return `${agentType} Consultation`;
    }
  }

  /**
   * Generate processed, user-friendly response from detailed analysis
   */
  async generateProcessedResponse(originalQuestion, detailedResponse, agentType, frameworkTitle) {
    console.log(`[AI_AGENT] Generating processed response for user display`);

    const prompt = this.buildProcessedResponsePrompt(message, detailedResponse, agentType, framework.title)

    const callGeminiApi = getGeminiApiForAgent();
    const processedResponse = await callGeminiApi(prompt, {
      temperature: 0.7,
      maxOutputTokens: 500
    });

    return processedResponse;
  }

  extractRulesFromFramework(framework) {
    const rules = [];

    if (framework.analysisSteps) {
      framework.analysisSteps.forEach(step => {
        if (step.rulesToApplyRef && Array.isArray(step.rulesToApplyRef)) {
          rules.push(...step.rulesToApplyRef.filter(rule => rule && rule._id));
        }
      });
    }

    const uniqueRules = rules.filter((rule, index, self) =>
      index === self.findIndex((r) => r._id.toString() === rule._id.toString())
    );

    console.log(`[AI_AGENT] Rules deduplicated: ${uniqueRules.length} unique rules`);
    return uniqueRules;
  }

  async getBestFramework(question, astrouid, userChart, userId, apiToken, agentType) {
    // Set thinking logger for search service before each call
    searchService.setThinkingLogger(this.thinkingLogger);
    return searchService.getBestFramework(question, astrouid, userChart, userId, apiToken, agentType);
  }

  async generateFrameworkBasedResponse(params) {
    const { prompt } = params;

    const callGeminiApi = getGeminiApiForAgent();
    const response = await callGeminiApi(prompt, {
      temperature: 0.7,
      maxOutputTokens: 3000
    });

    return response;
  }

  // Add this method to your AIAgentService class

  /**
   * Filter and format additional chart data for AI context
   * Only includes relevant data based on framework requirements
   */
  filterChartDataForContext(additionalChartData, framework, userQuestion) {
    if (!additionalChartData || Object.keys(additionalChartData).length === 0) {
      return '';
    }

    console.log(`[AI_AGENT] Filtering chart data for context optimization`);

    let filteredChartsText = '\n\nRELEVANT CHART DATA:\n';
    let dataIncluded = false;

    Object.entries(additionalChartData).forEach(([chartType, chartInfo]) => {
      const filteredData = this.extractRelevantChartData(chartType, chartInfo.data, framework, userQuestion);
      console.log(`[AI_AGENT] Filtered data for ${chartType}:`, filteredData);
      console.log(`[AI_AGENT] Filtered data for ${chartType}:`, filteredData);
      if (filteredData) {
        filteredChartsText += `\n${chartInfo.label}:\n${filteredData}\n`;
        dataIncluded = true;
      }
    });

    return dataIncluded ? filteredChartsText : '';
  }

  /**
   * Extract only relevant data from each chart type
   */
  extractRelevantChartData(chartType, chartData, framework, userQuestion) {
    if (!chartData) return null;

    switch (chartType.toLowerCase()) {
      case 'd1':
      case 'birth-chart':
        return this.filterBirthChartData(chartData, framework, userQuestion);

      case 'dasha':
        return this.filterDashaData(chartData, framework, userQuestion);

      case 'transit':
        return this.filterTransitData(chartData, framework, userQuestion);

      case 'navamsa':
        return this.filterNavamsaData(chartData, framework, userQuestion);
      case 'd9':
        return this.filterNavamsaData(chartData, framework, userQuestion);

      case 'good-bad-times':
        return this.filterGoodBadTimesData(chartData, framework, userQuestion);

      case 'panchang':
        return this.filterPanchangData(chartData, framework, userQuestion);

      case 'hora':
        return this.filterHoraData(chartData, framework, userQuestion);

      default:
        // For other divisional charts, extract basic planetary positions
        return this.filterDivisionalChartData(chartData, framework, userQuestion);
    }
  }

  /**
   * Filter birth chart data to include only relevant planets and houses
   */
  filterBirthChartData(chartData, framework, userQuestion) {
    // Remove sign_icon and planet_icon from ascendant and planets
    const cleanChart = JSON.parse(JSON.stringify(chartData)); // Deep copy

    if (cleanChart.ascendant) {
      delete cleanChart.ascendant.sign_icon;
    }

    if (Array.isArray(cleanChart.planets)) {
      cleanChart.planets = cleanChart.planets.map(planet => {
        const { sign_icon, planet_icon, ...rest } = planet;
        return rest;
      });
    }

    return JSON.stringify(cleanChart);
  }

  /**
   * Filter dasha data to show current and next few periods
   */
  filterDashaData(chartData, framework, userQuestion) {
    if (!chartData.current_dasha) return null;

    let filtered = `Current Period: ${chartData.current_dasha.mahadasha} MD / ${chartData.current_dasha.antardasha} AD`;

    if (chartData.current_dasha.start_date && chartData.current_dasha.end_date) {
      filtered += ` (${chartData.current_dasha.start_date} to ${chartData.current_dasha.end_date})`;
    }

    // Include next 2-3 upcoming periods if available
    if (chartData.dasha_list && chartData.dasha_list.length > 0) {
      const currentMaha = chartData.dasha_list.find(d =>
        d.maha_dasha_planet === chartData.current_dasha.mahadasha
      );

      if (currentMaha && currentMaha.antar_dashas) {
        const currentAntarIndex = currentMaha.antar_dashas.findIndex(ad =>
          ad.antar_dasha_planet === chartData.current_dasha.antardasha
        );

        if (currentAntarIndex >= 0 && currentAntarIndex < currentMaha.antar_dashas.length - 1) {
          const nextAntar = currentMaha.antar_dashas[currentAntarIndex + 1];
          filtered += `\nNext Period: ${chartData.current_dasha.mahadasha} MD / ${nextAntar.antar_dasha_planet} AD (${nextAntar.antar_start_date} to ${nextAntar.antar_end_date})`;
        }
      }
    }

    return filtered;
  }

  /**
   * Filter transit data to show only relevant planetary transits
   */
  filterTransitData(chartData, framework, userQuestion) {
    if (!chartData.transits) return null;

    const relevantPlanets = this.getRelevantPlanets(framework, userQuestion);
    let filtered = 'Current Transits:\n';

    Object.entries(chartData.transits).forEach(([planet, transitInfo]) => {
      if (relevantPlanets.length === 0 || relevantPlanets.includes(planet.toLowerCase())) {
        filtered += `${planet}: ${transitInfo.sign || 'Unknown'} (House ${transitInfo.house || 'Unknown'})\n`;
      }
    });

    return filtered;
  }

  /**
   * Filter Navamsa chart data
   */
  filterNavamsaData(chartData, framework, userQuestion) {
    console.log(`[AI_AGENT] Filtering Navamsa chart data`);
    // Navamsa chart typically contains detailed planetary positions
    console.log(`[AI_AGENT] Navamsa chart data: ${JSON.stringify(chartData)}`);
    // if (!chartData.planets) return null;

    // const relevantPlanets = this.getRelevantPlanets(framework, userQuestion);
    // let filtered = 'Navamsa Positions:\n';

    // chartData.planets.forEach(planet => {
    //   if (relevantPlanets.length === 0 || relevantPlanets.includes(planet.name.toLowerCase())) {
    //     filtered += `${planet.name}: ${planet.sign} (House ${planet.house})\n`;
    //   }
    // });

    return JSON.stringify(chartData);
  }

  /**
   * Filter good/bad times data
   */
  filterGoodBadTimesData(chartData, framework, userQuestion) {
    if (!chartData.auspicious_periods && !chartData.inauspicious_periods) return null;

    let filtered = '';

    if (chartData.auspicious_periods && chartData.auspicious_periods.length > 0) {
      filtered += 'Today\'s Auspicious Times:\n';
      chartData.auspicious_periods.slice(0, 3).forEach(period => {
        filtered += `${period.start_time} - ${period.end_time}: ${period.activity || 'General activities'}\n`;
      });
    }

    return chartData || null;
  }

  /**
   * Filter panchang data
   */
  filterPanchangData(chartData, framework, userQuestion) {
    if (!chartData.tithi && !chartData.nakshatra) return null;

    let filtered = `Tithi: ${chartData.tithi?.name || 'Unknown'}\n`;
    filtered += `Nakshatra: ${chartData.nakshatra?.name || 'Unknown'}\n`;

    if (chartData.yoga?.name) {
      filtered += `Yoga: ${chartData.yoga.name}\n`;
    }

    return filtered;
  }

  /**
   * Filter hora data
   */
  filterHoraData(chartData, framework, userQuestion) {
    if (!chartData.current_hora) return null;

    return `Current Hora: ${chartData.current_hora.planet || 'Unknown'} (${chartData.current_hora.effect || 'Unknown effect'})`;
  }

  /**
   * Filter divisional chart data
   */
  filterDivisionalChartData(chartData, framework, userQuestion) {
    // if (!chartData.planets) return null;

    // const relevantPlanets = this.getRelevantPlanets(framework, userQuestion);
    // let filtered = 'Key Positions:\n';

    // // Show only the most relevant planets (limit to 5)
    // const planetsToShow = chartData.planets
    //   .filter(planet => relevantPlanets.length === 0 || relevantPlanets.includes(planet.name.toLowerCase()))
    //   .slice(0, 5);

    // planetsToShow.forEach(planet => {
    //   filtered += `${planet.name}: ${planet.sign} (House ${planet.house})\n`;
    // });

    return chartData;
  }

  /**
   * Get relevant planets based on framework and question
   */
  getRelevantPlanets(framework, userQuestion) {
    const questionLower = userQuestion.toLowerCase();
    const frameworkText = `${framework.title} ${framework.description}`.toLowerCase();

    // Define planet relevance based on common astrological associations
    const planetAssociations = {
      'venus': ['marriage', 'love', 'relationship', 'spouse', 'beauty', 'luxury'],
      'jupiter': ['marriage', 'wisdom', 'children', 'education', 'spirituality', 'wealth'],
      'mars': ['energy', 'conflict', 'surgery', 'property', 'siblings', 'manglik'],
      'saturn': ['delay', 'obstacles', 'discipline', 'longevity', 'karma', 'timing'],
      'mercury': ['communication', 'business', 'education', 'intelligence', 'trade'],
      'sun': ['father', 'authority', 'government', 'ego', 'health', 'vitality'],
      'moon': ['mother', 'emotions', 'mind', 'public', 'water', 'travel'],
      'rahu': ['obsession', 'foreign', 'technology', 'unconventional', 'material'],
      'ketu': ['spirituality', 'detachment', 'past life', 'moksha', 'research']
    };

    let relevantPlanets = [];

    // Check framework's specified planets
    if (framework.planetsInvolved && framework.planetsInvolved.length > 0) {
      relevantPlanets.push(...framework.planetsInvolved.map(p => p.toLowerCase()));
    }

    // Check question keywords
    Object.entries(planetAssociations).forEach(([planet, keywords]) => {
      if (keywords.some(keyword => questionLower.includes(keyword) || frameworkText.includes(keyword))) {
        if (!relevantPlanets.includes(planet)) {
          relevantPlanets.push(planet);
        }
      }
    });

    // If no specific planets found, include major ones
    if (relevantPlanets.length === 0) {
      relevantPlanets = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn'];
    }

    console.log(`[AI_AGENT] Relevant planets identified: ${relevantPlanets.join(', ')}`);
    return relevantPlanets;
  }

  /**
   * Get relevant houses based on framework and question
   */
  getRelevantHouses(framework, userQuestion) {
    const questionLower = userQuestion.toLowerCase();

    // House associations
    const houseAssociations = {
      1: ['self', 'personality', 'appearance', 'health'],
      2: ['wealth', 'family', 'speech', 'food'],
      3: ['siblings', 'communication', 'courage', 'short travel'],
      4: ['mother', 'home', 'property', 'happiness'],
      5: ['children', 'education', 'creativity', 'romance'],
      6: ['health', 'enemies', 'service', 'debt'],
      7: ['marriage', 'spouse', 'partnership', 'business'],
      8: ['longevity', 'obstacles', 'inheritance', 'occult'],
      9: ['father', 'luck', 'religion', 'higher education'],
      10: ['career', 'reputation', 'government', 'status'],
      11: ['gains', 'friends', 'elder siblings', 'income'],
      12: ['expenses', 'foreign', 'spirituality', 'loss']
    };

    let relevantHouses = [];

    // Check framework's specified houses
    if (framework.housesInvolved && framework.housesInvolved.length > 0) {
      relevantHouses.push(...framework.housesInvolved);
    }

    // Check question keywords
    Object.entries(houseAssociations).forEach(([house, keywords]) => {
      if (keywords.some(keyword => questionLower.includes(keyword))) {
        const houseNum = parseInt(house);
        if (!relevantHouses.includes(houseNum)) {
          relevantHouses.push(houseNum);
        }
      }
    });

    return relevantHouses;
  }

  // Update the buildFrameworkPrompt method to use the filtered data
  buildFrameworkPrompt(params) {
    console.log(`[AI_AGENT] Building comprehensive framework-based prompt`);

    const {
      userQuestion,
      framework,
      rules,
      agentType,
      userChart,
      sessionHistory,
      additionalChartData
    } = params;

    // Format rules for the prompt
    const rulesText = rules.map((rule, index) => {
      return `Rule ${index + 1}:
- Condition: ${rule.conditionDescription}
- Effect: ${rule.effectDescription}`;
    }).join('\n\n');

    // Format framework steps
    const stepsText = framework.analysisSteps.map(step => {
      return `Step ${step.stepNumber}: ${step.stepTitle}
- ${step.description}
- Houses to examine: ${step.housesToExamine.join(', ')}
- Planets to examine: ${step.planetsToExamine.join(', ')}`;
    }).join('\n\n');

    // Use filtered chart data instead of raw data
    const additionalChartsText = this.filterChartDataForContext(additionalChartData, framework, userQuestion);

    // Build conversation history (limit to relevant parts) - Skip if this is the first message
    const isFirstMessage = sessionHistory.filter(msg => msg.role === 'user').length <= 1;
    const historyText = isFirstMessage ? '' : sessionHistory
      .slice(-3) // Reduced from 5 to 3 messages
      .filter(msg => msg.role !== 'system') // Exclude system messages
      .map(msg => `${msg.role}: ${msg.content.substring(0, 200)}${msg.content.length > 200 ? '...' : ''}`) // Truncate long messages
      .join('\n');

    const prompt = `You are an expert Vedic astrologer specializing as a ${agentType} advisor. You must provide a DETAILED, COMPREHENSIVE analysis using the provided framework and astrological rules.

CURRENT QUESTION: ${userQuestion}

${historyText ? `RECENT CONVERSATION:
${historyText}` : ''}

ANALYSIS FRAMEWORK TO FOLLOW:
Title: ${framework.title}
Description: ${framework.description}

FRAMEWORK STEPS:
${stepsText}

ASTROLOGICAL RULES TO APPLY:
${rulesText}

${userChart ? `USER'S BIRTH CHART: ${JSON.stringify(userChart)}
Ascendant: ${userChart.ascendant?.sign || 'Unknown'} at ${userChart.ascendant?.position}°, House ${userChart.ascendant?.house}
Current Dasha: ${userChart.currentDasha || 'Unknown'}
Current Transit: ${additionalChartData.transit.data.transit_table
    ?.map(obj => JSON.stringify(obj))
    .join('\n') || 'Unknown'}
Key Planet Positions: ${this.formatKeyPlanetPositions(userChart.planetPositions)}` : ''}

${additionalChartsText}

INSTRUCTIONS FOR DETAILED ANALYSIS:
1. Follow each framework step systematically and show your analysis for each step
2. Apply ALL relevant rules and explain how they affect the interpretation
3. Only apply the rules specified and DO NOT assumne any rules beyond those provided
4. Cite which rules you are applying at each step
5. Reference specific chart data when making predictions
6. Be very specific about timing if discussing when events will occur
7. Include analysis from additional charts if provided
8. Consider the effects described in the rules and explain their impact
9. Provide practical guidance and remedies based on the astrological analysis
10. Maintain a ${agentType === 'general' ? 'balanced and comprehensive' : `focused ${agentType}-oriented`} perspective
11. Use technical astrological terms and show detailed reasoning
12. Structure your response with clear sections for each framework step

This is a DETAILED INTERNAL ANALYSIS - be thorough, technical, and comprehensive. Show all your astrological reasoning and step-by-step analysis.`;

    return prompt;
  }

  /**
   * Format key planet positions in a concise way
   */
  formatKeyPlanetPositions(planetPositions) {
    if (!planetPositions || typeof planetPositions !== 'object') {
      return 'Not available';
    }

    const formatted = Object.entries(planetPositions)
      .slice(0, 7) // Limit to 7 most important planets
      .map(([planet, position]) => {
        if (position && position.house) {
          return `${planet}: House ${position.house}`;
        }
        return `${planet}: ${position}`;
      })
      .join(', ');

    return formatted || 'Not available';
  }

  async generateGeneralResponse(message, session) {
    console.log(`[AI_AGENT] Generating general response (no framework)`);

    const prompt = `You are an expert Vedic astrologer. The user has asked: "${message}"

    Please provide a helpful response based on general Vedic astrology principles. Note that you don't have a specific framework for this question, so provide general guidance that would be helpful to the user.
    
    FORMATTING REQUIREMENTS:
    - Use **bold text** (double asterisks) for key insights, important terms, and headings
    - Use *italic text* (single asterisks) for emphasis on specific points
    - Structure your response with clear sections using **bold headings** when appropriate
    - Use bullet points with asterisks (*) for lists and recommendations
    - Ensure markdown formatting enhances readability and highlights critical information
    
    Keep your response informative but acknowledge any limitations in providing specific predictions without detailed chart analysis. Use markdown formatting to make your response well-structured and easy to read.`;

    const callGeminiApi = getGeminiApiForAgent();
    const response = await callGeminiApi(prompt, {
      temperature: 0.7,
      maxOutputTokens: 1500
    });

    return response;
  }

  /**
   * Calculate processing time for display
   */
  calculateProcessingTime() {
    // Return a random time between 3-8 seconds for "thinking" display
    return Math.floor(Math.random() * 6) + 3;
  }

  /**
   * Get welcome message based on agent type
   */
  getWelcomeMessage(agentType) {
    const messages = {
      general: "Namaste! I'm your AI Vedic astrology assistant. I can help you understand various aspects of your life through the lens of Vedic astrology. What would you like to know?",
      marriage: "Namaste! I'm specialized in marriage and relationship astrology. I can help you understand marriage timing, compatibility, and relationship dynamics based on Vedic astrology. What would you like to know about your relationships?",
      career: "Namaste! I'm your career astrology advisor. I can guide you on career choices, professional timing, and work-related matters using Vedic astrology principles. How can I help with your career?",
      health: "Namaste! I'm focused on medical astrology. I can provide insights about health tendencies and wellness guidance based on your astrological chart. What health-related questions do you have?",
      timing: "Namaste! I specialize in muhurta and timing analysis. I can help you find auspicious times for important activities and understand your dasha periods. What timing question can I help with?",
      wealth: "Namaste! I'm your wealth and finance astrology advisor. I can provide insights about financial prospects and wealth accumulation based on Vedic principles. What would you like to know?",
      education: "Namaste! I specialize in educational astrology. I can guide you on learning paths, academic timing, and intellectual pursuits based on your chart. How can I help with your education?"
    };

    return messages[agentType] || messages.general;
  }

  /**
   * Get chat history for a user
   */
  async getChatHistory(userId, sessionId = null) {
    if (sessionId) {
      return ChatSession.findById(sessionId)
        .populate('context.currentFramework')
        .populate('messages.metadata.frameworkUsed');
    }

    return ChatSession.getActiveSessions(userId);
  }

  /**
   * Get all sessions for a user with basic info
   */
  async getUserSessions(userId, limit = 20) {
    return ChatSession.find({ userId })
      .select('_id title agentType status startedAt lastActiveAt messages')
      .sort({ lastActiveAt: -1 })
      .limit(limit)
      .lean();
  }

  /**
   * End a chat session
   */
  async endSession(sessionId) {
    const session = await ChatSession.findById(sessionId);
    if (session) {
      session.status = 'ended';
      session.endedAt = new Date();
      await session.save();
    }
    return session;
  }

  /**
   * Archive old sessions
   */
  async archiveOldSessions(userId, daysOld = 30) {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    return ChatSession.updateMany(
      {
        userId,
        lastActiveAt: { $lt: cutoffDate },
        status: 'active'
      },
      {
        status: 'archived'
      }
    );
  }
}

module.exports = new AIAgentService();