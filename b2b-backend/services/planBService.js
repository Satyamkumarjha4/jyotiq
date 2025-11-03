const { AnalysisFramework, AstrologyRule, ChatSession } = require('../models');
const { getOpenAIApi, chatCompletionStream } = require('./openaiService');
const searchService = require('./searchService');
const { ThinkingProcessLogger, LogInterceptor } = require('./ThinkingProcessLogger');

/**
 * Plan B Service - Managed Predictions with ChatGPT
 * Features:
 * - Uses ChatGPT for LLM operations
 * - Auto-generates missing rule effects
 * - Uses condition-only rules when effects are missing
 * - No custom rules support (upgrade message for Plan C)
 */
class PlanBService {
  constructor() {
    // Initialize thinking process logger
    this.thinkingLogger = new ThinkingProcessLogger();
    this.logInterceptor = new LogInterceptor(this.thinkingLogger);
  }

  /**
   * Set thinking logger (called from main service)
   */
  setThinkingLogger(thinkingLogger) {
    this.thinkingLogger = thinkingLogger;
    this.logInterceptor = new LogInterceptor(thinkingLogger);
  }

  /**
   * Process user message with Plan B logic
   */
  async* processUserMessageStream(params) {
    const {
      userId,
      astrouid,
      sessionId,
      message,
      agentType = 'general',
      userChart = null,
      apitoken = null,
      businessPlan = 'B'
    } = params;

    const messageId = `planB_msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    let session;
    let actualSessionId = sessionId;

    try {
      // Handle session first, before starting thinking process
      if (sessionId) {
        session = await ChatSession.findById(sessionId);
        if (!session || session.userId.toString() !== userId.toString()) {
          console.warn(`[PLAN_B] Invalid session for user ${userId}`);
          throw new Error('Invalid session');
        }
        console.log(`[PLAN_B] Found existing session: ${sessionId}`);
        actualSessionId = sessionId;
      } else {
        session = await this.createNewSession(userId, agentType, userChart, message);
        console.log(`[PLAN_B] Created new session: ${session._id}`);
        actualSessionId = session._id;
      }

      // NOW start thinking process logging with valid sessionId
      this.thinkingLogger.startProcess(actualSessionId, messageId, message, agentType);
      this.logInterceptor.startInterception();

      await session.addMessage('user', message);
      console.log(`[PLAN_B] Added user message to session`);

      this.thinkingLogger.logStep('plan_b_init', 'Initializing Plan B', {
        businessPlan,
        agentType,
        hasUserChart: !!userChart,
        messageLength: message.length
      }, 'info', [], {
        planBContext: {
          features: ['ChatGPT LLM', 'Auto-generate missing effects', 'Condition-only rules', 'No custom rules'],
          userMessage: message,
          processingMode: 'managed_predictions'
        }
      });

      // Framework search with Plan B constraints
      const frameworkResult = await this.getBestFrameworkPlanB(
        message,
        astrouid,
        userChart,
        userId,
        apitoken,
        agentType
      );
      console.log(`[PLAN_B] Framework search result:`, frameworkResult);

      if (!frameworkResult.success) {
        console.log(`[PLAN_B] No framework found, falling back to general response`);

        this.thinkingLogger.logStep('plan_b_fallback', 'No Framework Found - Using General Response', {
          reason: 'No suitable framework found'
        }, 'warning', [], {
          fallbackContext: {
            originalMessage: message,
            searchAttempted: true,
            fallbackReason: 'No frameworks met minimum threshold',
            frameworkSearchResult: frameworkResult
          }
        });

        const generalPrompt = `You are an expert Vedic astrologer. The user has asked: "${message}"

    Please provide a helpful response based on general Vedic astrology principles. Note that you don't have a specific framework for this question, so provide general guidance that would be helpful to the user.
    
    Keep your response informative but acknowledge any limitations in providing specific predictions without detailed chart analysis.`;

        const generalStream = chatCompletionStream([
          {
            role: "system",
            content: "You are an expert Vedic astrologer providing general guidance."
          },
          {
            role: "user",
            content: generalPrompt
          }
        ], {
          model: "gpt-5-mini",
          
          max_completion_tokens: 500
        });

        let generalResponse = "";
        for await (const chunk of generalStream) {
          yield { type: 'chunk', content: chunk };
          generalResponse += chunk;
        }

        await session.addMessage('assistant', generalResponse, {
          agentType,
          confidence: 'low',
          businessPlan: 'B'
        });

        // Complete thinking process
        const thinkingProcessId = await this.thinkingLogger.completeProcess(generalResponse, true);
        this.logInterceptor.stopInterception();

        yield {
          type: 'final',
          success: true,
          response: generalResponse,
          sessionId: session._id,
          frameworkUsed: null,
          confidence: 'low',
          businessPlan: 'B',
          thinkingProcessId
        };
        return;
      }

      // Enhanced framework loading with detailed logging
      this.thinkingLogger.logStep('framework_loading', 'Loading Framework and Rules', {
        frameworkId: frameworkResult.framework._id.toString(),
        frameworkTitle: frameworkResult.framework.title,
        confidence: frameworkResult.confidence,
        chartDataAvailable: Object.keys(frameworkResult.additionalChartData || {}).length,
        businessPlan: 'B'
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

      // Load framework and process rules for Plan B
      const framework = await AnalysisFramework.findById(frameworkResult.framework._id)
        .populate({
          path: 'analysisSteps.rulesToApplyRef',
          model: 'AstrologyRule'
        })
        .lean();
      console.log(`[PLAN_B] Loaded framework: ${framework.title}`);

      const allRules = this.extractRulesFromFramework(framework);
      console.log(`[PLAN_B] Extracted ${allRules.length} unique rules`);

      const processedRules = await this.processRulesPlanB(allRules);

      // Enhanced rule extraction logging
      this.thinkingLogger.logStep('rule_extraction', 'Extracted Astrological Rules', {
        totalRules: allRules.length,
        frameworkSteps: framework.analysisSteps?.length || 0,
        ruleCategories: [...new Set(allRules.map(r => r.category))],
        businessPlan: 'B'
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

      this.thinkingLogger.logStep('plan_b_rules_processed', 'Processed Rules for Plan B', {
        totalRules: processedRules.length,
        rulesWithEffects: processedRules.filter(r => r.hasEffect).length,
        rulesNeedingGeneration: processedRules.filter(r => !r.hasEffect).length
      }, 'info', [], {
        processedRules: processedRules,
        ruleProcessingStrategy: 'condition_only_with_auto_generation'
      });

      // Enhanced detailed analysis logging
      this.thinkingLogger.logStep('detailed_analysis', 'Generating Detailed Analysis', {
        chartDataTypes: Object.keys(frameworkResult.additionalChartData || {}),
        promptPreparation: 'Building comprehensive analysis prompt...',
        rulesCount: processedRules.length,
        businessPlan: 'B'
      }, 'info', [], {
        analysisContext: {
          framework: framework,
          rules: processedRules,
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
      const detailedPrompt = this.buildPlanBPrompt({
        userQuestion: message,
        framework,
        rules: processedRules,
        agentType,
        userChart,
        sessionHistory: session.messages,
        additionalChartData: frameworkResult.additionalChartData
      });

      // Generate analysis using ChatGPT
      const detailedResponse = await this.generateFrameworkResponsePlanB({
        prompt: detailedPrompt,
      });

      console.log(`[PLAN_B] Generated detailed response via ChatGPT API`);

      // Log LLM interaction with complete prompt
      this.thinkingLogger.logLLMInteraction(
        'Plan B Detailed Analysis',
        detailedPrompt,
        detailedResponse,
        'gpt-5-mini',
        { model: 'gpt-5-mini',  max_completion_tokens: 3000 }
      );

      if (this.thinkingLogger.steps.length > 0) {
        // Find the last LLM step and update with response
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

      const processedPrompt =  this.buildProcessedResponsePrompt(message, detailedResponse, agentType, framework.title);

      // Log the streaming LLM interaction
      this.thinkingLogger.logLLMInteraction(
        'Stream User Response',
        processedPrompt,
        null,
        'gpt-5-mini',
        { model: 'gpt-5-mini',  maxOutputTokens: 500 }
      );

      // Stream user-friendly response
      const stream = chatCompletionStream([
        {
          role: "system",
          content: "You are an expert astrologer creating user-friendly responses from technical analysis."
        },
        {
          role: "user",
          content: processedPrompt
        }
      ], {
        
        max_completion_tokens: 8000
      });

      let finalProcessedResponse = "";
      for await (const chunk of stream) {
        yield { type: 'chunk', content: chunk };
        finalProcessedResponse += chunk;
      }

      // console.log(finalProcessedResponse.length, "LENGTH OF FINAL RESPONSE");
      // console.log(finalProcessedResponse.substring(0, 500), "FINAL RESPONSE PREVIEW");

      console.log(`[PLAN_B] Generated processed response for user display`);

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

      // Optimize chart data for storage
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

      // Save response with Plan B metadata
      await session.addMessage('assistant', detailedResponse, {
        frameworkUsed: framework._id,
        confidence: frameworkResult.confidence,
        rulesApplied: processedRules.map(r => r._id),
        agentType,
        processedResponse: finalProcessedResponse,
        businessPlan: 'B',
        generatedEffectsCount: processedRules.filter(r => !r.hasEffect).length,
        thinkingProcessId: messageId,
        chartData: optimizedChartData,
        processingSteps: {
          frameworkAnalysis: true,
          chartDataFetched: Object.keys(frameworkResult.additionalChartData || {}).length,
          responseProcessed: true,
          planBSpecific: true
        }
      });

      // Update session context
      session.context.currentFramework = framework._id;
      session.context.appliedRules = processedRules.map(r => r._id);
      session.context.businessPlan = 'B';

      // Mark session as eligible for report generation if this is the first response
      const userMessageCount = session.messages.filter(msg => msg.role === 'user').length;
      if (userMessageCount === 1) {
        session.context.reportEligible = true;
        console.log(`[PLAN_B] Session marked as report eligible - first question answered`);
      }

      await session.save();

      console.log(`[PLAN_B] Session context updated and saved`);

      // Complete thinking process and save to database
      const thinkingProcessId = await this.thinkingLogger.completeProcess(finalProcessedResponse, true);
      this.logInterceptor.stopInterception();

      yield {
        type: 'final',
        success: true,
        response: finalProcessedResponse,
        detailedResponse,
        sessionId: session._id,
        frameworkUsed: framework.title,
        confidence: frameworkResult.confidence,
        businessPlan: 'B',
        rulesApplied: processedRules.length,
        generatedEffects: processedRules.filter(r => !r.hasEffect).length,
        processingTime: this.calculateProcessingTime ? this.calculateProcessingTime() : 'N/A',
        thinkingProcessId
      };

    } catch (error) {
      console.error('[PLAN_B] Error processing user message:', error);

      this.thinkingLogger.logStep('plan_b_error', 'Plan B Processing Error', {
        error: error.message,
        errorType: error.constructor.name
      }, 'error');

      // Complete thinking process with error
      await this.thinkingLogger.completeProcess(null, false, error);
      this.logInterceptor.stopInterception();

      throw error;
    }
  }

  /**
   * Process rules for Plan B - handle missing effects
   */
  async processRulesPlanB(rules) {
    const processedRules = [];

    for (const rule of rules) {
      const processedRule = {
        ...rule,
        hasEffect: !!(rule.effectDescription && rule.effectDescription.trim()),
        originalEffect: rule.effectDescription,
        needsGeneration: false
      };

      if (!processedRule.hasEffect) {
        processedRule.needsGeneration = true;
        // We'll generate the effect during prompt building
        this.thinkingLogger.logStep('plan_b_rule_needs_effect', 'Rule Needs Effect Generation', {
          ruleId: rule._id,
          category: rule.category,
          condition: rule.conditionDescription?.substring(0, 100)
        }, 'info');
      }

      processedRules.push(processedRule);
    }

    return processedRules;
  }

  /**
   * Build framework search specific to Plan B
   */
  async getBestFrameworkPlanB(question, astrouid, userChart, userId, apiToken, agentType) {
    // Set thinking logger for search service before each call
    searchService.setThinkingLogger(this.thinkingLogger);
    // Use the same search service but with Plan B constraints
    return searchService.getBestFramework(question, astrouid, userChart, userId, apiToken, agentType);
  }

  /**
   * Generate framework-based response using ChatGPT for Plan B
   */
  async generateFrameworkResponsePlanB(params) {
    const { prompt } = params;

    const openaiApi = getOpenAIApi();
    const response = await openaiApi.chat.completions.create({
      model: "gpt-5-mini",
      messages: [
        {
          role: "system",
          content: "You are an expert Vedic astrologer using Plan B managed predictions. Generate missing rule effects automatically and provide comprehensive analysis."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      
      max_completion_tokens: 16000
    });

//     console.log("FVGBNHJMYKU,MJNHBGFVGBNHYJMJNHBGFBGVNHYJMMNYHBGFVDCBGFRNYJUYNHBGFV ")
//     console.log(response.choices[0]);
//     console.log("Prompt token length estimate:", prompt.split(/\s+/).length);
// console.log("Response finish_reason:", response.choices[0].finish_reason);
// console.log("Response usage:", response.usage);


    const responseContent = response.choices[0].message.content;

    return responseContent;
  }

  /**
   * Build Plan B specific prompt
   */
  buildPlanBPrompt(params) {
    const {
      userQuestion,
      framework,
      rules,
      agentType,
      userChart,
      sessionHistory,
      additionalChartData
    } = params;

    // console.log(userChart, "USER CHART IN BUILD PROMPT");
    console.log(additionalChartData, "ADDITIONAL CHART DATA IN BUILD PROMPT");
    // console.log(additionalChartData?.navamsa.data, "ADDITIONAL CHART DATA NAVAMSA IN BUILD PROMPT");

    // Separate rules with and without effects
    const rulesWithEffects = rules.filter(r => r.hasEffect);
    const rulesNeedingEffects = rules.filter(r => r.needsGeneration);

    // Format rules with effects
    const rulesWithEffectsText = rulesWithEffects.map((rule, index) => {
      return `Complete Rule ${index + 1}:
- Condition: ${rule.conditionDescription}
- Effect: ${rule.effectDescription}`;
    }).join('\n\n');

    // Format rules needing effect generation
    const rulesNeedingEffectsText = rulesNeedingEffects.map((rule, index) => {
      return `Rule ${rulesWithEffects.length + index + 1} (Generate Effect):
- Category: ${rule.category}
- Condition: ${rule.conditionDescription}
- Strength: ${rule.probabilityOrStrength || 'Medium'}
- GENERATE APPROPRIATE EFFECT based on traditional Vedic astrology principles`;
    }).join('\n\n');

    // Format framework steps
    const stepsText = framework.analysisSteps.map(step => {
      return `Step ${step.stepNumber}: ${step.stepTitle}
- ${step.description}
- Houses to examine: ${step.housesToExamine.join(', ')}
- Planets to examine: ${step.planetsToExamine.join(', ')}`;
    }).join('\n\n');

    // Build conversation history - Skip if this is the first message
    const isFirstMessage = sessionHistory.filter(msg => msg.role === 'user').length <= 1;
    const historyText = isFirstMessage ? '' : sessionHistory
      .slice(-3)
      .filter(msg => msg.role !== 'system')
      .map(msg => `${msg.role}: ${msg.content.substring(0, 200)}${msg.content.length > 200 ? '...' : ''}`)
      .join('\n');

    // Format transit data separately
    const transitText = additionalChartData?.transit?.data 
      ? this.filterTransitData(additionalChartData.transit.data, framework, userQuestion)
      : 'Transit data not available';

    // Format customer details
    const customerDetails = additionalChartData?.customerDetails?.data;
    const customerInfoText = customerDetails ? `
USER INFORMATION:
- Age: ${customerDetails.age || 'Not available'} years
- Gender: ${customerDetails.gender || 'Not available'}
- Date of Birth: ${customerDetails.birth_date || 'Not available'}
- Birth Time: ${customerDetails.birth_time || 'Not available'}
- Birth Place: ${customerDetails.birth_place || 'Not available'}
` : '';

    // Format panchang details
    const panchangData = additionalChartData?.panchangDetails?.data;
    console.log('[BUILD_PROMPT] Panchang data:', panchangData);
    const panchangDetailsText = panchangData ? this.formatPanchangDetails(panchangData) : '';
    console.log('[BUILD_PROMPT] Formatted panchang text:', panchangDetailsText);

    const prompt = `You are an expert Vedic astrologer specializing as a ${agentType} advisor. Your task is to:

1. AUTOMATICALLY GENERATE missing rule effects for incomplete rules
2. AUTOMATICALLY GENERATE missing rules if needed based on the user's chart and question
3. Apply all rules (complete and generated) to provide comprehensive analysis
4. Follow the framework steps systematically

CURRENT QUESTION: ${userQuestion}

${customerInfoText}
${historyText ? `RECENT CONVERSATION:
${historyText}` : ''}

ANALYSIS FRAMEWORK:
Title: ${framework.title}
Description: ${framework.description}

FRAMEWORK STEPS:
${stepsText}

${rulesNeedingEffects.length > 0 ? `
RULES REQUIRING EFFECT GENERATION:
${rulesNeedingEffectsText}

IMPORTANT: For rules requiring generation, you must:
- Generate traditional Vedic astrology effects based on the condition
- Consider the planetary influences, house significations, and classical principles
- Provide realistic timelines and practical guidance
- Maintain consistency with established astrological literature
` : ''}



${this.filterChartDataForContext(additionalChartData, framework, userQuestion)}

${panchangDetailsText}

PLAN B INSTRUCTIONS:
1. Generate missing effects using traditional Vedic principles
2. Apply ALL rules (original + generated effects) systematically  
3. Follow each framework step with detailed analysis
4. Reference specific chart data when making predictions
5. Provide practical guidance and remedies
6. Use technical astrological terms with clear explanations
7. Structure response with clear sections for each framework step
8. Tag any generated effects clearly in your analysis
9. Maintain a ${agentType === 'general' ? 'balanced and comprehensive' : `focused ${agentType}-oriented`} perspective

Provide a DETAILED TECHNICAL ANALYSIS following the framework steps and applying all rules.`;

    return prompt;
  }

    /**
   * Helper function to build the prompt for the processed (user-friendly) response.
   */
  buildProcessedResponsePrompt(originalQuestion, detailedResponse, agentType, frameworkTitle) {
    return `You are Jyotiq, an expert astrologer who needs to create a crisp, engaging, and user-friendly response based on a detailed astrological analysis.

ORIGINAL USER QUESTION: ${originalQuestion}

DETAILED ANALYSIS (INTERNAL):
${detailedResponse}

FRAMEWORK USED: ${frameworkTitle}

Your task is to create a response as Jyotiq that is:
1. Concise but comprehensive (2-3 paragraphs maximum)
2. Easy to understand for non-astrologers
3. Engaging and conversational
4. Focuses on practical insights and actionable advice
5. Maintains the accuracy of the detailed analysis
6. Uses warm, encouraging tone

Guidelines:
- Refer to yourself as "Jyotiq"
- Start with a direct answer to their question
- Explain the key insights in simple terms
- Include 1 or 2 most important practical recommendations
- End warmly with encouragement
- Avoid technical jargon
- Use "Namaste" as a greeting if appropriate
- Make it feel personal and caring
- Keep overall answer length very short (maximum of 150-180 words)

FORMATTING REQUIREMENTS:
- Use **bold text** (double asterisks) for key insights, important terms, and headings
- Use *italic text* (single asterisks) for emphasis on specific points
- Structure your response with clear sections using **bold headings** when appropriate
- Use bullet points with asterisks (*) for lists and recommendations
- Ensure markdown formatting enhances readability and highlights critical information

Create a response that would make the user feel guided and understood.`;
  }

  /**
   * Generate processed response for Plan B
   */
  async generateProcessedResponsePlanB(prompt) {

    const openaiApi = getOpenAIApi();
    const response = await openaiApi.chat.completions.create({
      model: "gpt-5-mini",
      messages: [
        {
          role: "system",
          content: "You are an expert astrologer creating user-friendly responses from technical analysis."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      
      max_completion_tokens: 500
    });

    return response.choices[0].message.content;
  }

  /**
   * Generate general response for Plan B when no framework found
   */
  async generateGeneralResponsePlanB(message, session) {
    const prompt = `You are an expert Vedic astrologer. The user has asked: "${message}"

    Please provide a helpful response based on general Vedic astrology principles. Note that you don't have a specific framework for this question, so provide general guidance that would be helpful to the user.
    
    Keep your response informative but acknowledge any limitations in providing specific predictions without detailed chart analysis.`;

    const openaiApi = getOpenAIApi();
    const response = await openaiApi.chat.completions.create({
      model: "gpt-5-mini",
      messages: [
        {
          role: "system",
          content: "You are an expert Vedic astrologer providing general guidance."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      
      max_completion_tokens: 500
    });

    return response.choices[0].message.content;
  }

  /**
   * Create new session for Plan B
   */
  async createNewSession(userId, agentType, userChart, firstMessage) {
    const sessionTitle = await this.generateSessionTitle(firstMessage, agentType);

    const session = new ChatSession({
      userId,
      agentType,
      title: sessionTitle,
      context: { userChart, businessPlan: 'B' }
    });

    await session.addMessage('system', this.getWelcomeMessage(agentType), { 
      agentType, 
      businessPlan: 'B' 
    });

    return session;
  }

  /**
   * Generate session title for Plan B
   */
  async generateSessionTitle(message, agentType) {
    try {
      const prompt = `Generate a short, descriptive title (max 6 words) for an astrology chat session: "${message}"
      
      Session type: ${agentType} advisor (Plan B - Managed Predictions)
      
      Examples:
      - "Marriage Timing Analysis"  
      - "Career Guidance Session"
      - "Health Analysis Review"
      
      Return only the title.`;

      const openaiApi = getOpenAIApi();
      const response = await openaiApi.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.3,
        max_completion_tokens: 50
      });

      return response.choices[0].message.content.trim().replace(/['"]/g, '') || `${agentType} Consultation (Plan B)`;
    } catch (error) {
      console.error('[PLAN_B] Error generating session title:', error);
      return `${agentType} Consultation (Plan B)`;
    }
  }

  /**
   * Get welcome message for Plan B
   */
  getWelcomeMessage(agentType) {
    const messages = {
      general: "Namaste! I'm your AI Vedic astrology assistant using enhanced Plan B predictions. I combine traditional astrology with AI-generated insights for comprehensive guidance. What would you like to know?",
      marriage: "Namaste! I specialize in marriage and relationship astrology with Plan B managed predictions. I provide enhanced analysis combining traditional rules with AI insights. What would you like to know about your relationships?",
      career: "Namaste! I'm your career astrology advisor using Plan B enhanced predictions. I blend traditional Vedic principles with AI-generated insights for comprehensive career guidance. How can I help?",
      health: "Namaste! I focus on medical astrology with Plan B managed predictions, combining traditional health analysis with AI-enhanced insights. What health questions can I assist with?",
      timing: "Namaste! I specialize in timing analysis with Plan B enhanced predictions, combining traditional muhurta with AI insights. What timing questions can I help with?",
      wealth: "Namaste! I'm your wealth astrology advisor using Plan B managed predictions that blend traditional financial analysis with AI-enhanced insights. What financial guidance do you need?",
      education: "Namaste! I specialize in educational astrology with Plan B enhanced predictions, combining traditional learning analysis with AI insights. How can I help with your education?"
    };

    return messages[agentType] || messages.general;
  }

  /**
   * Extract rules from framework (shared logic)
   */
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

    return uniqueRules;
  }

  /**
   * Calculate processing time for display
   */
  calculateProcessingTime() {
    // Simple implementation - can be enhanced
    return 'Plan B Processing';
  }

  /**
   * Optimize chart data for database storage
   * Only stores essential data needed for future reference
   */
  optimizeChartDataForStorage(additionalChartData, framework, userQuestion) {
    if (!additionalChartData || Object.keys(additionalChartData).length === 0) {
      return {};
    }

    console.log(`[PLAN_B] Optimizing chart data for database storage`);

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
    if (!chartData.current_dasha || !chartData.dasha_list) return null;

    const { mahadasha, antardasha } = chartData.current_dasha;

    // Find the current mahadasha in the dasha_list
    const currentMahaDasha = chartData.dasha_list.find(
        dasha => dasha.maha_dasha_planet === mahadasha
    );

    if (!currentMahaDasha || !currentMahaDasha.antar_dashas) {
        return `Current Period: ${mahadasha} MD / ${antardasha} AD`;
    }

    // Find the current antardasha index
    const currentAntarIndex = currentMahaDasha.antar_dashas.findIndex(
        antar => antar.antar_dasha_planet === antardasha
    );

    if (currentAntarIndex === -1) {
        return `Current Period: ${mahadasha} MD / ${antardasha} AD`;
    }

    // Get current and next antardasha
    const currentAntar = currentMahaDasha.antar_dashas[currentAntarIndex];
    const nextAntar = currentMahaDasha.antar_dashas[currentAntarIndex + 1] || null;

    // Build filtered response
    let filtered = `Current Antardasha: ${currentAntar.antar_dasha_planet} (${currentAntar.antar_start_date} to ${currentAntar.antar_end_date})\n`;
    filtered += `Pratyantar Dashas:\n`;
    
    if (currentAntar.pratyantar_dashas && currentAntar.pratyantar_dashas.length > 0) {
        currentAntar.pratyantar_dashas.forEach((pratyantar, index) => {
            filtered += `  ${index + 1}. ${pratyantar.pratyantar_dasha_planet} (${pratyantar.pratyantar_start_date} to ${pratyantar.pratyantar_end_date})\n`;
        });
    }

    if (nextAntar) {
        filtered += `\nNext Antardasha: ${nextAntar.antar_dasha_planet} (${nextAntar.antar_start_date} to ${nextAntar.antar_end_date})\n`;
        filtered += `Pratyantar Dashas:\n`;
        
        if (nextAntar.pratyantar_dashas && nextAntar.pratyantar_dashas.length > 0) {
            nextAntar.pratyantar_dashas.forEach((pratyantar, index) => {
                filtered += `  ${index + 1}. ${pratyantar.pratyantar_dasha_planet} (${pratyantar.pratyantar_start_date} to ${pratyantar.pratyantar_end_date})\n`;
            });
        }
    } else {
        filtered += `\nNote: This is the last antardasha period in ${mahadasha} Mahadasha.`;
    }

    return filtered;
  }

  /**
   * Extract essential transit data for storage
   */
  extractEssentialTransit(chartData, framework, userQuestion) {
    if (!chartData || !chartData.transit_table) return null;

    let formatted = '';
    // let formatted = '=== CURRENT PLANETARY TRANSITS ===\n\n';

    if (Array.isArray(chartData.transit_table)) {
        chartData.transit_table.forEach((transit, index) => {
            formatted += `${index + 1}. ${transit.Planet || 'Unknown'}:\n`;
            formatted += `   Zodiac Sign: ${transit.Zodiac_Sign || 'Unknown'}\n`;
            formatted += `   Longitude: ${transit.Longitude ? parseFloat(transit.Longitude).toFixed(2) : 'Unknown'}°\n`;
            formatted += `   Nakshatra: ${transit.Nakshatra || 'Unknown'}\n`;
            formatted += `   Nakshatra Degree: ${transit.Nakshatra_Degree ? parseFloat(transit.Nakshatra_Degree).toFixed(2) : 'Unknown'}°\n`;
            formatted += `   Planet Tara: ${transit.Planet_Tara || 'Unknown'}\n`;
            formatted += `   Transit Period: ${transit.Nakshatra_Start || 'Unknown'} to ${transit.Nakshatra_End || 'Unknown'}\n`;
            formatted += '\n';
        });
    }

    return formatted;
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

  /**
   * Get relevant planets based on framework and user question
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

    console.log(`[PLAN_B] Relevant planets identified: ${relevantPlanets.join(', ')}`);
    return relevantPlanets;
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

  /**
   * Filter and format additional chart data for AI context
   * Only includes relevant data based on framework requirements
   */
  filterChartDataForContext(additionalChartData, framework, userQuestion) {
    if (!additionalChartData || Object.keys(additionalChartData).length === 0) {
      return '';
    }

    console.log(`[PLAN_B] Filtering chart data for context optimization`);

    let filteredChartsText = '\n\nRELEVANT CHART DATA:\n';
    let dataIncluded = false;

    Object.entries(additionalChartData).forEach(([chartType, chartInfo]) => {
      // Skip panchangDetails and customerDetails as they are handled separately
      if (chartType === 'panchangDetails' || chartType === 'customerDetails') {
        return;
      }
      
      const filteredData = this.extractRelevantChartData(chartType, chartInfo.data, framework, userQuestion);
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
      case 'd9':
        return this.filterNavamsaData(chartData, framework, userQuestion);

      case 'good-bad-times':
        return this.filterGoodBadTimesData(chartData, framework, userQuestion);

      case 'panchang':
        return this.filterPanchangData(chartData, framework, userQuestion);

      case 'hora':
        return this.filterHoraData(chartData, framework, userQuestion);

      default:
        return this.filterDivisionalChartData(chartData, framework, userQuestion);
    }
  }

  /**
   * Filter birth chart data to include only relevant planets and houses
   */
  filterBirthChartData(chartData, framework, userQuestion) {
      if (!chartData || !chartData.planets) return null;

      let formatted = '\n';

      // Format Ascendant
      if (chartData.ascendant) {
          formatted += `ASCENDANT (Lagna):\n`;
          formatted += `  Sign: ${chartData.ascendant.sign || 'Unknown'}\n`;
          formatted += `  Position: ${chartData.ascendant.position ? Math.round(chartData.ascendant.position * 100) / 100 : 'Unknown'}°\n`;
          formatted += `  House: ${chartData.ascendant.house || 'Unknown'}\n`;
          if (chartData.ascendant.nakshatra) {
              formatted += `  Nakshatra: ${chartData.ascendant.nakshatra}\n`;
          }
          formatted += '\n';
      }

      // Format Planets
      formatted += 'PLANETARY POSITIONS:\n';
      if (Array.isArray(chartData.planets)) {
          chartData.planets.forEach((planet, index) => {
              formatted += `\n${index + 1}. ${planet.name || 'Unknown'}:\n`;
              formatted += `   Sign: ${planet.sign || 'Unknown'}\n`;
              formatted += `   Position: ${planet.position ? Math.round(planet.position * 100) / 100 : 'Unknown'}°\n`;
              formatted += `   House: ${planet.house || 'Unknown'}\n`;
              
              if (planet.nakshatra) {
                  formatted += `   Nakshatra: ${planet.nakshatra}\n`;
              }
              
              if (planet.nakshatra_pad) {
                  formatted += `   Nakshatra Pada: ${planet.nakshatra_pad}\n`;
              }
              
              if (planet.retrograde !== undefined) {
                  formatted += `   Retrograde: ${planet.retrograde ? 'Yes' : 'No'}\n`;
              }
              
              if (planet.dignity) {
                  formatted += `   Dignity: ${planet.dignity}\n`;
              }
          });
      }

      // Format Houses (if available)
      if (chartData.houses && Array.isArray(chartData.houses)) {
          formatted += '\n\nHOUSE CUSPS:\n';
          chartData.houses.forEach((house, index) => {
              formatted += `\nHouse ${index + 1}:\n`;
              formatted += `   Sign: ${house.sign || 'Unknown'}\n`;
              formatted += `   Degree: ${house.degree ? Math.round(house.degree * 100) / 100 : 'Unknown'}°\n`;
              if (house.lord) {
                  formatted += `   Lord: ${house.lord}\n`;
              }
          });
      }

      return formatted;
  }

  /**
   * Filter dasha data to show current and next few periods
   */
  filterDashaData(chartData, framework, userQuestion) {
    if (!chartData.current_dasha || !chartData.dasha_list) return null;

    const { mahadasha, antardasha } = chartData.current_dasha;

    // Find the current mahadasha in the dasha_list
    const currentMahaDasha = chartData.dasha_list.find(
        dasha => dasha.maha_dasha_planet === mahadasha
    );

    if (!currentMahaDasha || !currentMahaDasha.antar_dashas) {
        return `Current Period: ${mahadasha} MD / ${antardasha} AD`;
    }

    // Find the current antardasha index
    const currentAntarIndex = currentMahaDasha.antar_dashas.findIndex(
        antar => antar.antar_dasha_planet === antardasha
    );

    if (currentAntarIndex === -1) {
        return `Current Period: ${mahadasha} MD / ${antardasha} AD`;
    }

    // Get current and next antardasha
    const currentAntar = currentMahaDasha.antar_dashas[currentAntarIndex];
    const nextAntar = currentMahaDasha.antar_dashas[currentAntarIndex + 1] || null;

    // Build filtered response
    let filtered = `Current Antardasha: ${currentAntar.antar_dasha_planet} (${currentAntar.antar_start_date} to ${currentAntar.antar_end_date})\n`;
    filtered += `Pratyantar Dashas:\n`;
    
    if (currentAntar.pratyantar_dashas && currentAntar.pratyantar_dashas.length > 0) {
        currentAntar.pratyantar_dashas.forEach((pratyantar, index) => {
            filtered += `  ${index + 1}. ${pratyantar.pratyantar_dasha_planet} (${pratyantar.pratyantar_start_date} to ${pratyantar.pratyantar_end_date})\n`;
        });
    }

    if (nextAntar) {
        filtered += `\nNext Antardasha: ${nextAntar.antar_dasha_planet} (${nextAntar.antar_start_date} to ${nextAntar.antar_end_date})\n`;
        filtered += `Pratyantar Dashas:\n`;
        
        if (nextAntar.pratyantar_dashas && nextAntar.pratyantar_dashas.length > 0) {
            nextAntar.pratyantar_dashas.forEach((pratyantar, index) => {
                filtered += `  ${index + 1}. ${pratyantar.pratyantar_dasha_planet} (${pratyantar.pratyantar_start_date} to ${pratyantar.pratyantar_end_date})\n`;
            });
        }
    } else {
        filtered += `\nNote: This is the last antardasha period in ${mahadasha} Mahadasha.`;
    }

    return filtered;
  }

  /**
   * Filter transit data to show only relevant planetary transits
   */
  filterTransitData(chartData, framework, userQuestion) {
    if (!chartData || !chartData.transit_table) return null;

    let formatted = '';
    // let formatted = '=== CURRENT PLANETARY TRANSITS ===\n\n';

    if (Array.isArray(chartData.transit_table)) {
        chartData.transit_table.forEach((transit, index) => {
            formatted += `${index + 1}. ${transit.Planet || 'Unknown'}:\n`;
            formatted += `   Zodiac Sign: ${transit.Zodiac_Sign || 'Unknown'}\n`;
            formatted += `   Longitude: ${transit.Longitude ? parseFloat(transit.Longitude).toFixed(2) : 'Unknown'}°\n`;
            formatted += `   Nakshatra: ${transit.Nakshatra || 'Unknown'}\n`;
            formatted += `   Nakshatra Degree: ${transit.Nakshatra_Degree ? parseFloat(transit.Nakshatra_Degree).toFixed(2) : 'Unknown'}°\n`;
            formatted += `   Planet Tara: ${transit.Planet_Tara || 'Unknown'}\n`;
            formatted += `   Transit Period: ${transit.Nakshatra_Start || 'Unknown'} to ${transit.Nakshatra_End || 'Unknown'}\n`;
            formatted += '\n';
        });
    }

    return formatted;
  }

  // ...existing code...
  /**
   * Filter Navamsa chart data
   */
  filterNavamsaData(chartData, framework, userQuestion) {
    if (!chartData) return null;

    // Handle legacy object format like navamsa.txt -> { output: { "0": {...}, "1": {...} }, statusCode: 200 }
    if (chartData.output && typeof chartData.output === 'object') {
      const signNames = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
      let formatted = '\n';

      // console.log(chartData.output);

      Object.keys(chartData.output).forEach(key => {
        const entry = chartData.output[key];
        // console.log(entry);
        if (!entry || !entry.name) return; // skip empty slots
        const isRetro = entry.isRetro === true || entry.isRetro === 'true' ? 'Yes' : 'No';
        const signNum = entry.current_sign || entry.sign || entry.nv_sign || null;
        const signName = signNum ? (signNames[Number(signNum) - 1] || 'Unknown') : 'Unknown';
        formatted += `${entry.name}:\n`;
        formatted += `   Retrograde: ${isRetro}\n`;
        formatted += `   Navamsa Sign: ${signNum !== null ? `${signNum} (${signName})` : 'Unknown'}\n`;
        formatted += `   House (Navamsa placement): ${entry.house_number || entry.house || 'Unknown'}\n\n`;
      });

      return formatted;
    }

    // Handle array-style navamsa charts: { planets: [ { name, sign, house, isRetro }, ... ] }
    if (Array.isArray(chartData.planets)) {
      let formatted = '\n';
      chartData.planets.forEach((p, i) => {
        formatted += `${i + 1}. ${p.name || 'Unknown'}:\n`;
        formatted += `   Navamsa Sign: ${p.sign || p.current_sign || 'Unknown'}\n`;
        formatted += `   House (Navamsa): ${p.house || p.house_number || 'Unknown'}\n`;
        if (p.isRetro !== undefined) {
          formatted += `   Retrograde: ${p.isRetro === true || p.isRetro === 'true' ? 'Yes' : 'No'}\n`;
        }
        formatted += '\n';
      });
      return formatted;
    }

    // Fallback: return a compact JSON string if unknown shape
    try {
      return `NAVAMSA (raw): ${JSON.stringify(chartData)}`;
    } catch (e) {
      return null;
    }
  }
// ...existing code...

  /**
   * Filter good/bad times data
   */
  filterGoodBadTimesData(chartData, framework, userQuestion) {
    return JSON.stringify(chartData);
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
   * Format detailed panchang data for prompt
   */
  formatPanchangDetails(panchangData) {
    if (!panchangData) return '';

    let formatted = '\nCURRENT PANCHANG:\n\n';

    // Tithi Details - Natural language format
    if (panchangData.tithi_durations) {
      const tithi = panchangData.tithi_durations;
      formatted += `Current Tithi: ${tithi.tithi_name || 'Unknown'} (${tithi.paksha || 'Unknown'} Paksha, Tithi #${tithi.tithi_number || 'N/A'})\n`;
      formatted += `Active Period: ${tithi.start_time || 'N/A'} to ${tithi.completion_time || 'N/A'}\n`;
      if (tithi.previous_tithi_name) {
        formatted += `Previous Tithi: ${tithi.previous_tithi_name} (${tithi.previous_tithi_start_time} to ${tithi.previous_tithi_end_time})\n`;
      }
      formatted += '\n';
    }

    // Nakshatra Details - Natural language format
    if (panchangData.nakshatra_durations) {
      const nakshatra = panchangData.nakshatra_durations;
      formatted += `Current Nakshatra: ${nakshatra.nakshatra || 'Unknown'}\n`;
      formatted += `Active Period: ${nakshatra.start_time || 'N/A'} to ${nakshatra.completion_time || 'N/A'}\n`;
      formatted += '\n';
    }

    // Yoga Details - Natural language format
    if (panchangData.yoga_durations) {
      const yoga = panchangData.yoga_durations;
      formatted += `Current Yoga: ${yoga.yoga_name || 'Unknown'} (Yoga #${yoga.yoga_number || 'N/A'})\n`;
      formatted += `Active Period: ${yoga.start_time || 'N/A'} to ${yoga.completion_time || 'N/A'}\n`;
      formatted += '\n';
    }

    // Karana Details - Natural language format
    if (panchangData.karana_durations) {
      const karana = panchangData.karana_durations;
      formatted += `Current Karana: ${karana.karana_name || 'Unknown'} (Karana #${karana.karana_number || 'N/A'})\n`;
      formatted += `Active Period: ${karana.start_time || 'N/A'} to ${karana.completion_time || 'N/A'}\n`;
      formatted += '\n';
    }

    // Weekday and Lunar Month - Natural language format
    const weekdayText = panchangData.vedicweekday ? panchangData.vedicweekday.name || 'Unknown' : 'Unknown';
    const lunarMonthText = panchangData.lunar_month_info 
      ? `${panchangData.lunar_month_info.lunar_month_name || 'Unknown'} (${panchangData.lunar_month_info.paksha || 'Unknown'} Paksha)` 
      : 'Unknown';

    formatted += `Vedic Weekday: ${weekdayText}\n`;
    formatted += `Lunar Month: ${lunarMonthText}\n`;

    return formatted;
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
    return JSON.stringify(chartData);
  }
}

module.exports = new PlanBService();