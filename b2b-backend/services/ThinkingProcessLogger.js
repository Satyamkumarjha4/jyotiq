// services/ThinkingProcessLogger.js
const { ThinkingProcess } = require('../models');

class ThinkingProcessLogger {
  constructor() {
    this.currentProcess = null;
    this.startTime = null;
    this.steps = [];
    this.isCapturing = false;
  }

  /**
   * Start capturing the thinking process for a message
   */
  startProcess(sessionId, messageId, userQuery, agentType) {
    // Handle case where sessionId might be null (for new sessions)
    const validSessionId = sessionId || 'temp_session_' + Date.now();
    
    this.currentProcess = {
      sessionId: validSessionId,
      messageId,
      userQuery,
      agentType,
      startTime: new Date(),
      steps: [],
      status: 'in_progress'
    };
    this.steps = [];
    this.isCapturing = true;
    this.startTime = Date.now();
    
    console.log(`[THINKING_LOGGER] 🚀 Started thinking process for message: ${messageId}`);
    
    // Log the initial step
    this.logStep('process_started', 'Process Initialization', {
      userQuery,
      agentType,
      sessionId: validSessionId?.toString().slice(-6)
    }, 'info');
  }

  /**
   * Log a thinking step with enhanced data capture
   */
  logStep(stepType, title, data = {}, level = 'info', substeps = [], detailedData = {}) {
    if (!this.isCapturing) return;

    const step = {
      stepId: `step_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      stepType,
      title,
      timestamp: new Date(),
      duration: Date.now() - this.startTime,
      level, // 'info', 'success', 'warning', 'error'
      data,
      detailedData, // Full untruncated data for detailed view
      substeps: substeps || [],
      metadata: {
        memoryUsage: process.memoryUsage(),
        cpuTime: process.cpuUsage()
      }
    };

    this.steps.push(step);
    console.log(`[THINKING_LOGGER] 📝 Step logged: ${stepType} - ${title}`);
  }

  /**
   * Log framework selection with detailed information
   */
  logFrameworkSelection(framework, confidence, score) {
    if (!this.isCapturing) return;

    this.logStep('framework_selection', 'Best Framework Selected', {
      frameworkId: framework._id?.toString(),
      frameworkTitle: framework.title,
      confidence,
      score,
      category: framework.category
    }, 'success', [], {
      // Store complete framework data for detailed view
      fullFramework: framework,
      selectionCriteria: {
        score,
        confidence,
        relevanceFactors: framework.relevanceFactors,
        analysisSteps: framework.analysisSteps?.length || 0,
        chartsUsed: framework.chartsUsed?.length || 0
      }
    });
  }

  /**
   * Log chart data fetching with complete data
   */
  logChartDataFetch(chartType, chartData, success = true, error = null) {
    if (!this.isCapturing) return;

    this.logStep('chart_data_fetch', `Fetched ${chartType} Chart Data`, {
      chartType,
      success,
      dataSize: chartData ? JSON.stringify(chartData).length : 0,
      error: error?.message
    }, success ? 'success' : 'error', [], {
      // Store complete chart data
      fullChartData: chartData,
      chartMetadata: {
        fetchTimestamp: new Date(),
        dataKeys: chartData ? Object.keys(chartData) : [],
        dataStructure: this.analyzeDataStructure(chartData)
      }
    });
  }

  /**
   * Log LLM prompts and responses with complete data
   */
  logLLMInteraction(promptType, prompt, response, model, config = {}) {
    if (!this.isCapturing) return;

    this.logStep('llm_processing', `${promptType}`, {
      promptType,
      model,
      promptLength: prompt?.length || 0,
      responseLength: response?.length || 0,
      temperature: config.temperature,
      maxTokens: config.maxOutputTokens
    }, 'info', [], {
      // Store complete prompt and response
      fullPrompt: prompt,
      fullResponse: response,
      modelConfig: config,
      interactionMetadata: {
        timestamp: new Date(),
        estimatedTokens: Math.ceil((prompt?.length || 0) / 4), // Rough estimate
        processingTime: Date.now() - this.startTime
      }
    });
  }

  /**
   * Log search operations with detailed results
   */
  logSearchOperation(searchType, query, results, metadata = {}) {
    if (!this.isCapturing) return;

    this.logStep('semantic_search', `${searchType} Search`, {
      searchType,
      query,
      resultCount: Array.isArray(results) ? results.length : 0,
      ...metadata
    }, 'info', [], {
      // Store complete search results
      fullResults: results,
      searchMetadata: {
        timestamp: new Date(),
        queryLength: query?.length || 0,
        ...metadata
      }
    });
  }

  /**
   * Analyze data structure for metadata
   */
  analyzeDataStructure(data) {
    if (!data) return null;
    
    if (Array.isArray(data)) {
      return {
        type: 'array',
        length: data.length,
        sampleItem: data[0] ? Object.keys(data[0]) : []
      };
    } else if (typeof data === 'object') {
      return {
        type: 'object',
        keys: Object.keys(data),
        nestedStructure: Object.entries(data).reduce((acc, [key, value]) => {
          acc[key] = Array.isArray(value) ? 'array' : typeof value;
          return acc;
        }, {})
      };
    }
    
    return { type: typeof data };
  }

  /**
   * Log a substep within the current main step
   */
  logSubstep(parentStepType, substepTitle, data = {}, level = 'info') {
    if (!this.isCapturing) return;

    const parentStep = this.steps.find(step => step.stepType === parentStepType);
    if (parentStep) {
      const substep = {
        substepId: `substep_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        title: substepTitle,
        timestamp: new Date(),
        duration: Date.now() - this.startTime,
        level,
        data
      };
      
      parentStep.substeps.push(substep);
      console.log(`[THINKING_LOGGER] 📋 Substep logged: ${substepTitle} under ${parentStepType}`);
    }
  }

  /**
   * Complete the thinking process and save to database
   */
  async completeProcess(finalResponse, success = true, error = null) {
    if (!this.isCapturing || !this.currentProcess) return null;

    try {
      this.logStep('process_completed', 'Process Completion', {
        success,
        totalSteps: this.steps.length,
        totalDuration: Date.now() - this.startTime,
        finalResponseLength: finalResponse?.length || 0,
        error: error?.message || null
      }, success ? 'success' : 'error');

      const processData = {
        ...this.currentProcess,
        endTime: new Date(),
        totalDuration: Date.now() - this.startTime,
        steps: this.steps,
        finalResponse,
        success,
        error: error?.message || null,
        status: 'completed',
        metadata: {
          nodeVersion: process.version,
          platform: process.platform,
          totalMemoryUsed: process.memoryUsage().heapUsed
        }
      };

      console.log(`[THINKING_LOGGER] 💾 Attempting to save thinking process with data:`, {
        sessionId: processData.sessionId,
        messageId: processData.messageId,
        stepCount: processData.steps.length,
        stepTypes: processData.steps.map(s => s.stepType)
      });

      // Save to database
      const thinkingProcess = new ThinkingProcess(processData);
      await thinkingProcess.save();

      console.log(`[THINKING_LOGGER] ✅ Thinking process saved to database: ${thinkingProcess._id}`);
      console.log(`[THINKING_LOGGER] ✅ Thinking process saved to database with message id: ${thinkingProcess.messageId}`);
      
      this.reset();
      return thinkingProcess._id;
    } catch (error) {
      console.error('[THINKING_LOGGER] ❌ Error saving thinking process:', error);
      this.reset();
      return null;
    }
  }

  /**
   * Reset the logger state
   */
  reset() {
    this.currentProcess = null;
    this.startTime = null;
    this.steps = [];
    this.isCapturing = false;
  }

  /**
   * Get current process summary (for real-time updates)
   */
  getCurrentSummary() {
    if (!this.isCapturing) return null;

    return {
      ...this.currentProcess,
      currentStep: this.steps[this.steps.length - 1],
      totalSteps: this.steps.length,
      currentDuration: Date.now() - this.startTime
    };
  }
}

// Wrapper functions to intercept console.log calls from specific services
class LogInterceptor {
  constructor(thinkingLogger) {
    this.thinkingLogger = thinkingLogger;
    this.originalConsoleLog = console.log;
    this.originalConsoleError = console.error;
    this.originalConsoleWarn = console.warn;
  }

  /**
   * Start intercepting console logs for thinking process
   */
  startInterception() {
    const self = this;
    
    // Intercept console.log
    console.log = (...args) => {
      self.originalConsoleLog(...args);
      self.processLogMessage('info', args);
    };

    // Intercept console.error  
    console.error = (...args) => {
      self.originalConsoleError(...args);
      self.processLogMessage('error', args);
    };

    // Intercept console.warn
    console.warn = (...args) => {
      self.originalConsoleWarn(...args);
      self.processLogMessage('warning', args);
    };
  }

  /**
   * Stop intercepting and restore original console methods
   */
  stopInterception() {
    console.log = this.originalConsoleLog;
    console.error = this.originalConsoleError;
    console.warn = this.originalConsoleWarn;
  }

  /**
   * Process intercepted log messages and categorize them
   */
  processLogMessage(level, args) {
    if (!this.thinkingLogger.isCapturing) return;

    const message = args.join(' ');
    
    // Parse different service logs based on patterns
    if (message.includes('[AI_AGENT]')) {
      this.parseAIAgentLog(message, level);
    } else if (message.includes('[SEMANTIC_SEARCH]')) {
      this.parseSearchLog(message, level);
    } else if (message.includes('[FETCH_')) {
      this.parseChartFetchLog(message, level);
    } else if (message.includes('[GET_BEST_FRAMEWORK]')) {
      this.parseFrameworkLog(message, level);
    } else if (message.includes('Gemini')) {
      this.parseGeminiLog(message, level);
    }
  }

  parseAIAgentLog(message, level) {
    if (message.includes('Processing message for user')) {
      const userIdMatch = message.match(/user (\w+)/);
      const agentMatch = message.match(/agentType: (\w+)/);
      
      this.thinkingLogger.logStep('user_message_processing', 'Processing User Message', {
        userId: userIdMatch?.[1],
        agentType: agentMatch?.[1],
        rawMessage: message
      }, level);
    } else if (message.includes('Framework search result')) {
      this.thinkingLogger.logSubstep('framework_search', 'Framework Search Completed', {
        rawMessage: message
      }, level);
    } else if (message.includes('Generated detailed response')) {
      this.thinkingLogger.logStep('detailed_response', 'Generated Detailed Response', {
        rawMessage: message
      }, level);
    } else if (message.includes('Generated processed response')) {
      this.thinkingLogger.logStep('processed_response', 'Generated User-Friendly Response', {
        rawMessage: message
      }, level);
    } else if (message.includes('Optimized chart data')) {
      this.thinkingLogger.logStep('data_optimization', 'Optimized Chart Data for Storage', {
        rawMessage: message
      }, level);
    }
  }

  parseSearchLog(message, level) {
    if (message.includes('Starting semantic search')) {
      const queryMatch = message.match(/query: "([^"]+)"/);
      
      this.thinkingLogger.logStep('semantic_search', 'Semantic Framework Search', {
        query: queryMatch?.[1],
        rawMessage: message
      }, level);
    } else if (message.includes('Retrieved') && message.includes('results from vector search')) {
      const countMatch = message.match(/Retrieved (\d+) results/);
      
      this.thinkingLogger.logSubstep('semantic_search', 'Vector Search Results', {
        resultCount: countMatch?.[1],
        rawMessage: message
      }, level);
    } else if (message.includes('Determined topic')) {
      const topicMatch = message.match(/topic: (\w+)/);
      
      this.thinkingLogger.logSubstep('semantic_search', 'Topic Determination', {
        topic: topicMatch?.[1],
        rawMessage: message
      }, level);
    }
  }

  parseChartFetchLog(message, level) {
    if (message.includes('Fetching additional chart data')) {
      this.thinkingLogger.logStep('chart_data_fetch', 'Fetching Additional Chart Data', {
        rawMessage: message
      }, level);
    } else if (message.includes('Successfully fetched') && message.includes('data')) {
      const chartMatch = message.match(/fetched (\w+) data/);
      
      this.thinkingLogger.logSubstep('chart_data_fetch', `Fetched ${chartMatch?.[1] || 'Chart'} Data`, {
        chartType: chartMatch?.[1],
        rawMessage: message
      }, 'success');
    } else if (message.includes('Error fetching')) {
      const chartMatch = message.match(/Error fetching (\w+)/);
      
      this.thinkingLogger.logSubstep('chart_data_fetch', `Error Fetching ${chartMatch?.[1] || 'Chart'}`, {
        chartType: chartMatch?.[1],
        rawMessage: message
      }, 'error');
    }
  }

  parseFrameworkLog(message, level) {
    if (message.includes('Finding best framework')) {
      const questionMatch = message.match(/question: "([^"]+)"/);
      
      this.thinkingLogger.logStep('framework_search', 'Finding Best Framework', {
        question: questionMatch?.[1],
        rawMessage: message
      }, level);
    } else if (message.includes('Found framework with') && message.includes('confidence')) {
      const confidenceMatch = message.match(/(\w+) confidence/);
      const scoreMatch = message.match(/score: ([\d.]+)/);
      
      this.thinkingLogger.logSubstep('framework_search', 'Framework Selected', {
        confidence: confidenceMatch?.[1],
        score: scoreMatch?.[1],
        rawMessage: message
      }, 'success');
    }
  }

  parseGeminiLog(message, level) {
    if (message.includes('Sending prompt to Gemini')) {
      this.thinkingLogger.logStep('llm_processing', 'Sending Request to Gemini AI', {
        rawMessage: message.substring(0, 200) + '...' // Truncate long prompts
      }, level);
    } else if (message.includes('Gemini model:')) {
      const modelMatch = message.match(/Gemini model: ([\w-]+)/);
      
      this.thinkingLogger.logSubstep('llm_processing', 'Gemini Configuration', {
        model: modelMatch?.[1],
        rawMessage: message
      }, level);
    }
  }
}

module.exports = { ThinkingProcessLogger, LogInterceptor };