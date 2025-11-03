const { AnalysisFramework, AstrologyRule, ChatSession, User } = require('../models');
const { getOpenAIApi, chatCompletion, chatCompletionStream, generateRuleEffect, validateCustomRule } = require('./openaiService');
const searchService = require('./searchService');
const { ThinkingProcessLogger, LogInterceptor } = require('./ThinkingProcessLogger');

/**
 * Plan C Service - Hybrid Custom Rules with ChatGPT
 * Features:
 * - Always uses ChatGPT for LLM operations
 * - Supports custom rule creation and management
 * - Merges AstroAI native rules + user custom rules (default)
 * - "Use my rules only" toggle option
 * - Auto-generates missing effects using GPT
 * - Advanced rule validation and enhancement
 */
class PlanCService {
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
   * Process user message with Plan C logic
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
      businessPlan = 'C',
      useCustomRulesOnly = false // New parameter for Plan C
    } = params;

    const messageId = `planC_msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    let session;
    let actualSessionId = sessionId;

    try {
      // Handle session first, before starting thinking process
      if (sessionId) {
        session = await ChatSession.findById(sessionId);
        if (!session || session.userId.toString() !== userId.toString()) {
          console.warn(`[PLAN_C] Invalid session for user ${userId}`);
          throw new Error('Invalid session');
        }
        console.log(`[PLAN_C] Found existing session: ${sessionId}`);
        actualSessionId = sessionId;
      } else {
        session = await this.createNewSession(userId, agentType, userChart, message);
        console.log(`[PLAN_C] Created new session: ${session._id}`);
        actualSessionId = session._id;
      }

      // NOW start thinking process logging with valid sessionId
      this.thinkingLogger.startProcess(actualSessionId, messageId, message, agentType);
      this.logInterceptor.startInterception();

      await session.addMessage('user', message);
      console.log(`[PLAN_C] Added user message to session`);

      this.thinkingLogger.logStep('plan_c_init', 'Initializing Plan C', {
        businessPlan,
        agentType,
        hasUserChart: !!userChart,
        messageLength: message.length,
        useCustomRulesOnly
      }, 'info', [], {
        planCContext: {
          features: ['ChatGPT LLM', 'Custom rules support', 'Rule merging', 'Auto-generate effects', 'Rule validation'],
          userMessage: message,
          processingMode: 'hybrid_custom_rules',
          ruleStrategy: useCustomRulesOnly ? 'custom_only' : 'merged_rules'
        }
      });

      // Framework search with Plan C constraints
      const frameworkResult = await this.getBestFrameworkPlanC(
        message,
        astrouid,
        userChart,
        userId,
        apitoken,
        agentType,
        useCustomRulesOnly
      );
      console.log(`[PLAN_C] Framework search result:`, frameworkResult);

      if (!frameworkResult.success) {
        console.log(`[PLAN_C] No framework found, falling back to general response`);

        this.thinkingLogger.logStep('plan_c_fallback', 'No Framework Found - Using General Response', {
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
          businessPlan: 'C'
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
          businessPlan: 'C',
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
        businessPlan: 'C',
        useCustomRulesOnly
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

      // Load framework and process rules for Plan C
      const framework = await AnalysisFramework.findById(frameworkResult.framework._id)
        .populate({
          path: 'analysisSteps.rulesToApplyRef',
          model: 'AstrologyRule'
        })
        .lean();
      console.log(`[PLAN_C] Loaded framework: ${framework.title}`);

      const allRules = this.extractRulesFromFramework(framework);
      console.log(`[PLAN_C] Extracted ${allRules.length} unique rules`);

      // Get custom rules for this business/user
      this.thinkingLogger.logStep('custom_rules_fetch', 'Fetching Custom Rules', {
        userId: userId.toString().slice(-6)
      }, 'info');

      const customRules = await this.getCustomRules(userId);
      console.log(`[PLAN_C] Found ${customRules.length} custom rules`);

      this.thinkingLogger.logStep('custom_rules_loaded', 'Custom Rules Loaded', {
        customRulesCount: customRules.length,
        customRuleCategories: [...new Set(customRules.map(r => r.category))]
      }, 'info', [], {
        customRules: customRules,
        customRuleAnalysis: {
          byCategory: customRules.reduce((acc, rule) => {
            acc[rule.category] = (acc[rule.category] || 0) + 1;
            return acc;
          }, {}),
          validated: customRules.filter(r => r.metadata?.validated).length,
          unvalidated: customRules.filter(r => !r.metadata?.validated).length
        }
      });
      
      // Process and merge rules based on Plan C logic
      const processedRules = await this.processRulesPlanC(
        allRules,
        customRules,
        useCustomRulesOnly
      );

      // Enhanced rule extraction logging
      this.thinkingLogger.logStep('rule_extraction', 'Extracted Astrological Rules', {
        totalRules: allRules.length,
        frameworkSteps: framework.analysisSteps?.length || 0,
        ruleCategories: [...new Set(allRules.map(r => r.category))],
        businessPlan: 'C'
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

      this.thinkingLogger.logStep('plan_c_rules_processed', 'Processed Rules for Plan C', {
        totalRules: processedRules.length,
        nativeRules: processedRules.filter(r => r.source === 'native').length,
        customRules: processedRules.filter(r => r.source === 'custom').length,
        rulesNeedingGeneration: processedRules.filter(r => !r.hasEffect).length,
        useCustomRulesOnly
      }, 'info', [], {
        processedRules: processedRules,
        ruleProcessingStrategy: useCustomRulesOnly ? 'custom_only' : 'hybrid_merged',
        customRulesSummary: customRules.map(r => ({
          id: r._id,
          category: r.category,
          hasEffect: !!r.effectDescription
        }))
      });

      // Enhanced detailed analysis logging
      this.thinkingLogger.logStep('detailed_analysis', 'Generating Detailed Analysis', {
        chartDataTypes: Object.keys(frameworkResult.additionalChartData || {}),
        promptPreparation: 'Building comprehensive analysis prompt...',
        rulesCount: processedRules.length,
        businessPlan: 'C',
        useCustomRulesOnly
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
          chartData: frameworkResult.additionalChartData,
          customRulesUsed: processedRules.filter(r => r.source === 'custom').length
        }
      });

      // Build prompt and log it
      const detailedPrompt = this.buildPlanCPrompt({
        userQuestion: message,
        framework,
        rules: processedRules,
        agentType,
        userChart,
        sessionHistory: session.messages,
        additionalChartData: frameworkResult.additionalChartData,
        useCustomRulesOnly
      });

      // Generate analysis using ChatGPT with Plan C features
      const detailedResponse = await this.generateFrameworkResponsePlanC({
        prompt: detailedPrompt,
      });

      console.log(`[PLAN_C] Generated detailed response via ChatGPT API`);

      // Log LLM interaction with complete prompt
      this.thinkingLogger.logLLMInteraction(
        'Plan C Detailed Analysis',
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

      const processedPrompt = this.buildProcessedResponsePrompt(message, detailedResponse, agentType, framework.title);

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

      console.log(`[PLAN_C] Generated processed response for user display`);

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

      // Save response with Plan C metadata
      await session.addMessage('assistant', detailedResponse, {
        frameworkUsed: framework._id,
        confidence: frameworkResult.confidence,
        rulesApplied: processedRules.map(r => r._id),
        agentType,
        processedResponse: finalProcessedResponse,
        businessPlan: 'C',
        useCustomRulesOnly,
        nativeRulesCount: processedRules.filter(r => r.source === 'native').length,
        customRulesCount: processedRules.filter(r => r.source === 'custom').length,
        generatedEffectsCount: processedRules.filter(r => !r.hasEffect).length,
        thinkingProcessId: messageId,
        chartData: optimizedChartData,
        processingSteps: {
          frameworkAnalysis: true,
          chartDataFetched: Object.keys(frameworkResult.additionalChartData || {}).length,
          responseProcessed: true,
          planCSpecific: true,
          hybridRulesUsed: !useCustomRulesOnly
        }
      });

      // Update session context
      session.context.currentFramework = framework._id;
      session.context.appliedRules = processedRules.map(r => r._id);
      session.context.businessPlan = 'C';
      session.context.useCustomRulesOnly = useCustomRulesOnly;

      // Mark session as eligible for report generation if this is the first response
      const userMessageCount = session.messages.filter(msg => msg.role === 'user').length;
      if (userMessageCount === 1) {
        session.context.reportEligible = true;
        console.log(`[PLAN_C] Session marked as report eligible - first question answered`);
      }

      await session.save();

      console.log(`[PLAN_C] Session context updated and saved`);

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
        businessPlan: 'C',
        rulesApplied: processedRules.length,
        nativeRules: processedRules.filter(r => r.source === 'native').length,
        customRules: processedRules.filter(r => r.source === 'custom').length,
        generatedEffects: processedRules.filter(r => !r.hasEffect).length,
        useCustomRulesOnly,
        processingTime: this.calculateProcessingTime ? this.calculateProcessingTime() : 'N/A',
        thinkingProcessId
      };

    } catch (error) {
      console.error('[PLAN_C] Error processing user message:', error);

      this.thinkingLogger.logStep('plan_c_error', 'Plan C Processing Error', {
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
   * Get custom rules for a business/user
   */
  async getCustomRules(userId) {
    try {
      // Get business ID from user
      const user = await User.findById(userId).lean();
      if (!user || !user.businessId) {
        console.log('[PLAN_C] No business ID found for user, no custom rules available');
        return [];
      }

      // Find custom rules for this business
      const customRules = await AstrologyRule.find({
        'metadata.businessId': user.businessId,
        'metadata.isCustomRule': true
      }).lean();

      console.log(`[PLAN_C] Found ${customRules.length} custom rules for business ${user.businessId}`);
      return customRules;
    } catch (error) {
      console.error('[PLAN_C] Error fetching custom rules:', error);
      return [];
    }
  }

  /**
   * Process rules for Plan C - merge native and custom rules
   */
  async processRulesPlanC(nativeRules, customRules, useCustomRulesOnly) {
    const processedRules = [];

    // Determine which rules to use
    const rulesToProcess = useCustomRulesOnly ? customRules : [...nativeRules, ...customRules];

    this.thinkingLogger.logStep('plan_c_rule_selection', 'Selecting Rules for Plan C', {
      strategy: useCustomRulesOnly ? 'custom_only' : 'merged',
      nativeRulesAvailable: nativeRules.length,
      customRulesAvailable: customRules.length,
      totalSelected: rulesToProcess.length
    }, 'info');

    for (const rule of rulesToProcess) {
      const isCustomRule = customRules.some(cr => cr._id.toString() === rule._id.toString());
      
      const processedRule = {
        ...rule,
        source: isCustomRule ? 'custom' : 'native',
        hasEffect: !!(rule.effectDescription && rule.effectDescription.trim()),
        originalEffect: rule.effectDescription,
        needsGeneration: false,
        isValidated: isCustomRule ? !!rule.metadata?.validated : true
      };

      if (!processedRule.hasEffect) {
        processedRule.needsGeneration = true;
        this.thinkingLogger.logStep('plan_c_rule_needs_effect', 'Rule Needs Effect Generation', {
          ruleId: rule._id,
          category: rule.category,
          source: processedRule.source,
          condition: rule.conditionDescription?.substring(0, 100)
        }, 'info');
      }

      // For custom rules, add validation status
      if (isCustomRule && !processedRule.isValidated) {
        this.thinkingLogger.logStep('plan_c_custom_rule_unvalidated', 'Unvalidated Custom Rule', {
          ruleId: rule._id,
          category: rule.category
        }, 'warning');
      }

      processedRules.push(processedRule);
    }

    // Remove duplicates (if any custom rule overrides a native one)
    const uniqueRules = this.removeDuplicateRules(processedRules);

    return uniqueRules;
  }

  /**
   * Remove duplicate rules (custom rules take precedence over native ones)
   */
  removeDuplicateRules(rules) {
    const ruleMap = new Map();
    
    // First pass: add all rules
    rules.forEach(rule => {
      const key = `${rule.category}_${rule.conditionDescription}`.toLowerCase();
      ruleMap.set(key, rule);
    });

    // Second pass: custom rules override native ones
    rules.forEach(rule => {
      const key = `${rule.category}_${rule.conditionDescription}`.toLowerCase();
      const existing = ruleMap.get(key);
      
      if (existing && rule.source === 'custom' && existing.source === 'native') {
        ruleMap.set(key, rule); // Custom rule overrides native
      }
    });

    return Array.from(ruleMap.values());
  }

  /**
   * Create custom rule for Plan C business
   */
  async createCustomRule(userId, ruleData) {
    try {
      const user = await User.findById(userId).lean();
      if (!user || !user.businessId) {
        throw new Error('Business ID required for custom rule creation');
      }

      // Validate rule data
      const validation = await validateCustomRule(ruleData);
      
      const customRule = new AstrologyRule({
        ...ruleData,
        metadata: {
          businessId: user.businessId,
          isCustomRule: true,
          createdBy: userId,
          validated: false,
          validationReport: validation
        },
        tags: [...(ruleData.tags || []), 'custom', 'plan-c']
      });

      await customRule.save();

      this.thinkingLogger.logStep('plan_c_custom_rule_created', 'Custom Rule Created', {
        ruleId: customRule._id,
        category: ruleData.category,
        businessId: user.businessId
      }, 'info');

      return customRule;
    } catch (error) {
      console.error('[PLAN_C] Error creating custom rule:', error);
      throw error;
    }
  }

  /**
   * Validate and enhance custom rule
   */
  async validateAndEnhanceCustomRule(ruleId) {
    try {
      const rule = await AstrologyRule.findById(ruleId);
      if (!rule || !rule.metadata?.isCustomRule) {
        throw new Error('Custom rule not found');
      }

      const validation = await validateCustomRule(rule);
      
      // If effect is missing, generate it
      if (!rule.effectDescription || !rule.effectDescription.trim()) {
        const generatedEffect = await generateRuleEffect(
          rule.conditionDescription,
          rule.category,
          rule.probabilityOrStrength
        );
        
        rule.effectDescription = generatedEffect;
        rule.metadata.effectGenerated = true;
      }

      rule.metadata.validated = true;
      rule.metadata.validationReport = validation;
      rule.metadata.validatedAt = new Date();

      await rule.save();

      return rule;
    } catch (error) {
      console.error('[PLAN_C] Error validating custom rule:', error);
      throw error;
    }
  }

  /**
   * Build framework search specific to Plan C
   */
  async getBestFrameworkPlanC(question, astrouid, userChart, userId, apiToken, agentType, useCustomRulesOnly) {
    // Set thinking logger for search service before each call
    searchService.setThinkingLogger(this.thinkingLogger);
    
    // Use the same search service but with Plan C constraints
    
    // If using custom rules only, we might need to adjust the framework search
    // For now, use the same framework search but log the custom rule context

    return searchService.getBestFramework(question, astrouid, userChart, userId, apiToken, agentType);
  }

  /**
   * Generate framework-based response using ChatGPT for Plan C
   */
  async generateFrameworkResponsePlanC(params) {
    const { prompt } = params;

    const response = await chatCompletion([
      {
        role: "system",
        content: "You are an expert Vedic astrologer using Plan C hybrid custom rules. You can work with both traditional AstroAI rules and custom business-specific rules. Generate missing effects and provide comprehensive analysis."
      },
      {
        role: "user",
        content: prompt
      }
    ], {
      model: "gpt-5-mini",
      
      max_completion_tokens: 16000
    });

    return response;
  }

  /**
   * Build Plan C specific prompt with custom rules support
   */
  buildPlanCPrompt(params) {
    const {
      userQuestion,
      framework,
      rules,
      agentType,
      userChart,
      sessionHistory,
      additionalChartData,
      useCustomRulesOnly
    } = params;

    // Separate rules by source and completeness
    const nativeRules = rules.filter(r => r.source === 'native' && r.hasEffect);
    const customRules = rules.filter(r => r.source === 'custom' && r.hasEffect);
    const rulesNeedingEffects = rules.filter(r => r.needsGeneration);

    // Format complete native rules
    const nativeRulesText = nativeRules.map((rule, index) => {
      return `Native Rule ${index + 1}:
- Condition: ${rule.conditionDescription}
- Effect: ${rule.effectDescription}`;
    }).join('\n\n');

    // Format complete custom rules
    const customRulesText = customRules.map((rule, index) => {
      return `Custom Rule ${index + 1}:
- Category: ${rule.category}
- Condition: ${rule.conditionDescription}
- Effect: ${rule.effectDescription}
- Strength: ${rule.probabilityOrStrength || 'Medium'}
- Source: Business Custom Rule${rule.isValidated ? ' (Validated)' : ' (Unvalidated)'}`;
    }).join('\n\n');

    // Format rules needing effect generation
    const rulesNeedingEffectsText = rulesNeedingEffects.map((rule, index) => {
      return `Rule ${index + 1} (Generate Effect):
- Category: ${rule.category}
- Condition: ${rule.conditionDescription}
- Strength: ${rule.probabilityOrStrength || 'Medium'}
- Source: ${rule.source === 'custom' ? 'Business Custom Rule' : 'AstroAI Traditional'}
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

    const prompt = `You are an expert Vedic astrologer specializing as a ${agentType} advisor. Your task is to:

1. Work with both traditional astrological rules and business-specific custom rules
2. AUTOMATICALLY GENERATE missing rule effects for incomplete rules
3. Apply all rules (native + custom + generated) for comprehensive analysis
4. Follow the framework steps systematically

CURRENT QUESTION: ${userQuestion}

${historyText ? `RECENT CONVERSATION:
${historyText}` : ''}

ANALYSIS FRAMEWORK:
Title: ${framework.title}
Description: ${framework.description}

FRAMEWORK STEPS:
${stepsText}

${!useCustomRulesOnly && nativeRules.length > 0 ? `
TRADITIONAL ASTROAI RULES:
${nativeRulesText}
` : ''}

${customRules.length > 0 ? `
BUSINESS CUSTOM RULES:
${customRulesText}
` : ''}

${rulesNeedingEffects.length > 0 ? `
RULES REQUIRING EFFECT GENERATION:
${rulesNeedingEffectsText}

IMPORTANT: For rules requiring effect generation, you must:
- Generate traditional Vedic astrology effects based on the condition
- Consider the planetary influences, house significations, and classical principles
- Provide realistic timelines and practical guidance
- Maintain consistency with established astrological literature
- For custom rules, ensure effects align with business-specific needs while staying traditional
` : ''}

${userChart ? `USER'S BIRTH CHART: ${JSON.stringify(userChart)}
Ascendant: ${userChart.ascendant?.sign || 'Unknown'} at ${userChart.ascendant?.position}°, House ${userChart.ascendant?.house}
Current Dasha: ${userChart.currentDasha || 'Unknown'}
Current Transit: ${additionalChartData.transit.data.transit_table
    ?.map(obj => JSON.stringify(obj))
    .join('\n') || 'Unknown'}
Key Planet Positions: ${this.formatKeyPlanetPositions(userChart.planetPositions)}` : ''}

${this.filterChartDataForContext(additionalChartData, framework, userQuestion)}

PLAN C INSTRUCTIONS:
1. Generate missing effects using traditional Vedic principles
2. Apply ALL rules (native + custom + generated effects) systematically
3. Follow each framework step with detailed analysis
4. Reference specific chart data when making predictions
5. Provide practical guidance and remedies
6. Use technical astrological terms with clear explanations
7. Structure response with clear sections for each framework step
8. Highlight the value of custom rules when applicable
9. Maintain a ${agentType === 'general' ? 'balanced and comprehensive' : `focused ${agentType}-oriented`} perspective

Provide a DETAILED TECHNICAL ANALYSIS following the framework steps and applying all available rules.`;

    return prompt;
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

Guidelines:
- Start with a direct answer to their question
- Explain the key insights in simple terms
- Include 2-3 most important practical recommendations
- End warmly with encouragement
- Avoid technical jargon
- Use "Namaste" as a greeting if appropriate
- Make it feel personal and caring

FORMATTING REQUIREMENTS:
- Use **bold text** (double asterisks) for key insights, important terms, and headings
- Use *italic text* (single asterisks) for emphasis on specific points
- Structure your response with clear sections using **bold headings** when appropriate
- Use bullet points with asterisks (*) for lists and recommendations
- Ensure markdown formatting enhances readability and highlights critical information

Create a response that would make the user feel guided and understood.`;
  }

  /**
   * Generate processed response for Plan C
   */
  async generateProcessedResponsePlanC(prompt) {
   
    const response = await chatCompletion([
      {
        role: "system",
        content: "You are an expert astrologer creating premium user-friendly responses from technical analysis."
      },
      {
        role: "user",
        content: prompt
      }
    ], {
      model: "gpt-5-mini",
      
      max_completion_tokens: 500
    });

    return response;
  }

  /**
   * Generate general response for Plan C when no framework found
   */
  async generateGeneralResponsePlanC(message, session) {
    const prompt = `You are an expert Vedic astrologer using Plan C (Hybrid Custom Rules). The user asked: "${message}"

Provide a helpful response based on general Vedic astrology principles enhanced with the flexibility of custom analysis approaches. Since no specific framework was found, provide general guidance while acknowledging the premium nature of Plan C service.

Mention that for more detailed predictions with custom rule analysis, specific birth chart details would be beneficial.`;

    const response = await chatCompletion([
      {
        role: "system",
        content: "You are an expert Vedic astrologer providing premium general guidance with Plan C capabilities."
      },
      {
        role: "user",
        content: prompt
      }
    ], {
      model: "gpt-5-mini",
      
      max_completion_tokens: 1500
    });

    return response;
  }

  /**
   * Create new session for Plan C
   */
  async createNewSession(userId, agentType, userChart, firstMessage) {
    const sessionTitle = await this.generateSessionTitle(firstMessage, agentType);

    const session = new ChatSession({
      userId,
      agentType,
      title: sessionTitle,
      context: { userChart, businessPlan: 'C' }
    });

    await session.addMessage('system', this.getWelcomeMessage(agentType), { 
      agentType, 
      businessPlan: 'C' 
    });

    return session;
  }

  /**
   * Generate session title for Plan C
   */
  async generateSessionTitle(message, agentType) {
    try {
      const response = await chatCompletion([
        {
          role: "system",
          content: "Create concise, professional titles for premium astrology consultation sessions."
        },
        {
          role: "user",
          content: `Generate a short, descriptive title (max 6 words) for a premium astrology consultation: "${message}"

Session type: ${agentType} advisor (Plan C - Hybrid Custom)

Examples:
- "Premium Marriage Timing Analysis"
- "Custom Career Guidance Session"  
- "Advanced Health Analysis"

Return only the title.`
        }
      ], {
        model: "gpt-3.5-turbo",
        temperature: 0.3,
        max_completion_tokens: 50
      });

      return response.trim().replace(/['"]/g, '') || `${agentType} Premium Consultation`;
    } catch (error) {
      console.error('[PLAN_C] Error generating session title:', error);
      return `${agentType} Premium Consultation`;
    }
  }

  /**
   * Get welcome message for Plan C
   */
  getWelcomeMessage(agentType) {
    const messages = {
      general: "Namaste! I'm your premium AI Vedic astrology assistant with Plan C hybrid capabilities. I combine traditional astrology wisdom with your custom rules and AI-enhanced insights for the most personalized guidance. What would you like to explore?",
      marriage: "Namaste! I specialize in marriage and relationship astrology with Plan C premium features. I blend traditional rules with custom analysis and AI insights for highly personalized relationship guidance. What would you like to know?",
      career: "Namaste! I'm your premium career astrology advisor using Plan C hybrid analysis. I combine traditional Vedic principles with custom rules and AI insights for personalized career guidance. How can I help?",
      health: "Namaste! I focus on medical astrology with Plan C premium capabilities, combining traditional health analysis with custom rules and AI-enhanced insights. What health questions can I assist with?",
      timing: "Namaste! I specialize in timing analysis with Plan C premium features, combining traditional muhurta with custom timing rules and AI insights. What timing questions can I help with?",
      wealth: "Namaste! I'm your premium wealth astrology advisor using Plan C hybrid analysis that blends traditional financial principles with custom rules and AI insights. What financial guidance do you need?",
      education: "Namaste! I specialize in educational astrology with Plan C premium capabilities, combining traditional learning analysis with custom educational rules and AI insights. How can I help with your education?"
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
   * Get custom rules dashboard data for a business
   */
  async getCustomRulesDashboard(userId) {
    try {
      const user = await User.findById(userId).lean();
      if (!user || !user.businessId) {
        return { customRules: [], stats: { total: 0, validated: 0, needingEffects: 0 } };
      }

      const customRules = await AstrologyRule.find({
        'metadata.businessId': user.businessId,
        'metadata.isCustomRule': true
      }).lean();

      const stats = {
        total: customRules.length,
        validated: customRules.filter(r => r.metadata?.validated).length,
        needingEffects: customRules.filter(r => !r.effectDescription || !r.effectDescription.trim()).length,
        categories: [...new Set(customRules.map(r => r.category))]
      };

      return { customRules, stats };
    } catch (error) {
      console.error('[PLAN_C] Error getting custom rules dashboard:', error);
      throw error;
    }
  }

  /**
   * Calculate processing time for display
   */
  calculateProcessingTime() {
    // Simple implementation - can be enhanced
    return 'Plan C Processing';
  }

  /**
   * Optimize chart data for database storage
   * Only stores essential data needed for future reference
   */
  optimizeChartDataForStorage(additionalChartData, framework, userQuestion) {
    if (!additionalChartData || Object.keys(additionalChartData).length === 0) {
      return {};
    }

    console.log(`[PLAN_C] Optimizing chart data for database storage`);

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

    console.log(`[PLAN_C] Relevant planets identified: ${relevantPlanets.join(', ')}`);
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

    console.log(`[PLAN_C] Filtering chart data for context optimization`);

    let filteredChartsText = '\n\nRELEVANT CHART DATA:\n';
    let dataIncluded = false;

    Object.entries(additionalChartData).forEach(([chartType, chartInfo]) => {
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

    return filtered;
  }

  /**
   * Filter transit data to show only relevant planetary transits
   */
  filterTransitData(chartData, framework, userQuestion) {
    if (!chartData.transits) return null;

    let filtered = 'Current Transits:\n';

    Object.entries(chartData.transits).forEach(([planet, transitInfo]) => {
      filtered += `${planet}: ${transitInfo.sign || 'Unknown'} (House ${transitInfo.house || 'Unknown'})\n`;
    });

    return filtered;
  }

  /**
   * Filter Navamsa chart data
   */
  filterNavamsaData(chartData, framework, userQuestion) {
    return JSON.stringify(chartData);
  }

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

module.exports = new PlanCService();
