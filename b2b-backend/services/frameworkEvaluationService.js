// ========================
// Enhanced Framework Evaluation Service
// ========================

const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const { AnalysisFramework, AstrologyRule } = require('../models');
const { getGeminiApi, getGeminiApiCustom } = require('./llmService');

class FrameworkEvaluationService {
  constructor() {
    this.evaluationResults = new Map();
    this.loadedDatasets = new Map();
  }

  /**
   * Load and analyze dataset structure
   */
  async loadEvaluationDataset(csvFilePath, datasetName) {
    try {
      console.log(`📊 Loading dataset: ${datasetName}`);

      const records = [];
      const columnTypes = {};
      let firstRow = true;

      return new Promise((resolve, reject) => {
        fs.createReadStream(csvFilePath)
          .pipe(csv())
          .on('data', (row) => {
            if (firstRow) {
              // Analyze column types from first row
              Object.keys(row).forEach(col => {
                const value = row[col];
                if (this.isDateColumn(col, value)) {
                  columnTypes[col] = 'date';
                } else if (this.isTimeColumn(col, value)) {
                  columnTypes[col] = 'time';
                } else if (this.isNumericColumn(col, value)) {
                  columnTypes[col] = 'numeric';
                } else if (this.isListColumn(col, value)) {
                  columnTypes[col] = 'list';
                } else {
                  columnTypes[col] = 'text';
                }
              });
              firstRow = false;
            }
            records.push(row);
          })
          .on('end', () => {
            const dataset = {
              name: datasetName,
              filePath: csvFilePath,
              records,
              columnTypes,
              columns: Object.keys(records[0] || {}),
              recordCount: records.length,
              loadedAt: new Date()
            };

            this.loadedDatasets.set(datasetName, dataset);

            console.log(`✅ Dataset loaded: ${records.length} records, ${Object.keys(columnTypes).length} columns`);
            resolve({
              datasetName,
              recordCount: records.length,
              columns: Object.keys(columnTypes),
              columnTypes,
              availableMetrics: this.identifyAvailableMetrics(columnTypes)
            });
          })
          .on('error', reject);
      });
    } catch (error) {
      console.error(`❌ Error loading dataset: ${error.message}`);
      throw error;
    }
  }

  /**
   * Identify available evaluation metrics based on dataset columns
   */
  identifyAvailableMetrics(columnTypes) {
    const metrics = {
      basic: [],
      astrological: [],
      personal: [],
      timing: []
    };

    Object.entries(columnTypes).forEach(([column, type]) => {
      const columnLower = column.toLowerCase();

      // Basic demographic metrics
      if (columnLower.includes('gender')) {
        metrics.basic.push({ column, type, metric: 'gender_prediction' });
      }
      if (columnLower.includes('biography') || columnLower.includes('description')) {
        metrics.personal.push({ column, type, metric: 'personality_traits' });
      }
      if (columnLower.includes('categories') || columnLower.includes('profession')) {
        metrics.personal.push({ column, type, metric: 'career_prediction' });
      }
      if (columnLower.includes('relationships')) {
        metrics.personal.push({ column, type, metric: 'relationship_analysis' });
      }

      // Timing-related metrics
      if (columnLower.includes('marriage') && type === 'date') {
        metrics.timing.push({ column, type, metric: 'marriage_timing' });
      }
      if (columnLower.includes('career') && type === 'date') {
        metrics.timing.push({ column, type, metric: 'career_timing' });
      }

      // Astrological metrics
      if (columnLower.includes('sun_sign') || columnLower.includes('moon_sign')) {
        metrics.astrological.push({ column, type, metric: 'sign_analysis' });
      }
      if (columnLower.includes('ascendant')) {
        metrics.astrological.push({ column, type, metric: 'ascendant_analysis' });
      }
    });

    return metrics;
  }

  /**
   * Enhanced framework evaluation with flexible metrics
   */
  async evaluateFramework(frameworkId, datasetName, evaluationConfig) {
    const evaluationId = `eval_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    try {
      console.log(`🧪 Starting enhanced evaluation: ${evaluationId}`);

      // Load framework with all details
      const framework = await AnalysisFramework.findById(frameworkId)
        .populate('analysisSteps.rulesToApplyRef')
        .lean();

      if (!framework) {
        throw new Error(`Framework ${frameworkId} not found`);
      }

      // Get dataset
      const dataset = this.loadedDatasets.get(datasetName);
      if (!dataset) {
        throw new Error(`Dataset ${datasetName} not found`);
      }

      // Validate selected metrics against dataset
      const validatedMetrics = this.validateMetrics(evaluationConfig.selectedMetrics, dataset);

      // Setup evaluation
      const startTime = Date.now();
      const maxRecords = Math.min(evaluationConfig.maxRecords || 20, dataset.records.length);
      const testRecords = dataset.records.slice(0, maxRecords);

      const results = {
        evaluationId,
        frameworkId: framework._id,
        frameworkTitle: framework.title,
        datasetName,
        startTime: new Date(startTime),
        evaluationConfig,
        validatedMetrics,
        totalRecords: testRecords.length,
        recordResults: [],
        metricResults: {},
        summary: {},
        endTime: null,
        totalDuration: 0
      };

      // Process each record
      for (let i = 0; i < testRecords.length; i++) {
        const record = testRecords[i];
        console.log(`📋 Processing record ${i + 1}/${testRecords.length}: ${record.name || 'Unknown'}`);

        const recordResult = await this.evaluateRecordAgainstFramework(
          record,
          framework,
          validatedMetrics,
          evaluationConfig
        );

        results.recordResults.push(recordResult);
      }

      // Calculate metrics and summary
      results.metricResults = this.calculateMetricResults(results.recordResults, validatedMetrics);
      results.summary = this.calculateEvaluationSummary(results);
      results.endTime = new Date();
      results.totalDuration = Date.now() - startTime;

      // Store results
      this.evaluationResults.set(evaluationId, results);

      console.log(`✅ Evaluation completed: ${results.summary.overallAccuracy}% accuracy`);
      return results;

    } catch (error) {
      console.error(`❌ Evaluation failed: ${error.message}`);
      throw error;
    }
  }

  /**
   * Evaluate individual record against framework
   */
  async evaluateRecordAgainstFramework(record, framework, validatedMetrics, evaluationConfig) {
    try {
      // Create birth chart context from record
      const chartContext = this.createChartContext(record);

      // Build framework analysis prompt
      const analysisPrompt = this.buildFrameworkAnalysisPrompt(
        framework,
        chartContext,
        validatedMetrics,
        evaluationConfig
      );
      console.log(`Analysis prompt :`, analysisPrompt);
      // Get LLM analysis using the framework
      const callGeminiApiCustom = getGeminiApiCustom();
      const analysisResponse = await callGeminiApiCustom(analysisPrompt, {
        temperature: 0.1,
        maxOutputTokens: 3000,
        responseType: 'text' // Since we're extracting JSON manually
      });


      // Extract structured result from response
      const extractedResult = this.extractStructuredResult(analysisResponse);

      // Compare with actual dataset values
      const comparison = this.compareWithDataset(extractedResult, record, validatedMetrics);

      return {
        recordName: record.name || 'Unknown',
        chartContext,
        analysisResponse,
        extractedResult,
        comparison,
        accuracy: comparison.overallAccuracy,
        timestamp: new Date()
      };

    } catch (error) {
      console.error(`❌ Error evaluating record: ${error.message}`);
      return {
        recordName: record.name || 'Unknown',
        error: error.message,
        accuracy: 0,
        timestamp: new Date()
      };
    }
  }

  /**
   * Build comprehensive framework analysis prompt
   */
  buildFrameworkAnalysisPrompt(framework, chartContext, validatedMetrics, evaluationConfig) {
    // console.log(`🔧 Building analysis prompt for framework: ${JSON.stringify(framework)}`);

    const prompt = `
You are an expert Vedic astrologer evaluating a birth chart using the specific framework: "${framework.title}".

FRAMEWORK TO FOLLOW EXACTLY:
${framework.description}

Main Question: ${framework.mainQuestionAddressed}

ANALYSIS STEPS TO EXECUTE:
${framework.analysisSteps.map((step, index) => {
      // Format rules properly
      let rulesText = 'No specific rules defined for this step.';
      if (step.rulesToApplyRef && step.rulesToApplyRef.length > 0) {
        rulesText = step.rulesToApplyRef.map(rule => {
          // Handle both populated and non-populated rule references
          if (typeof rule === 'object' && rule !== null) {
            const ruleTitle = rule.title || rule.ruleId || 'Unnamed Rule';
            const ruleDesc = rule.description || rule.effectDescription || 'No description available';
            const ruleCondition = rule.conditionDescription || '';

            return `- ${ruleTitle}: ${ruleCondition ? ruleCondition + ' - ' : ''}${ruleDesc}`;
          } else {
            return `- Rule ID: ${rule}`;
          }
        }).join('\n');
      }

      return `
STEP ${step.stepNumber}: ${step.stepTitle}
${step.description}

Charts to examine: ${step.chartsToExamine?.join(', ') || 'D-1'}
Houses to examine: ${step.housesToExamine?.join(', ') || 'Not specified'}
Planets to examine: ${step.planetsToExamine?.join(', ') || 'All planets'}
Yogas to check: ${step.yogasToCheck?.join(', ') || 'None specified'}
Aspects to consider: ${step.aspectsToConsider?.join(', ') || 'Standard aspects'}
Dasha analysis: ${step.dashaAnalysisPoints?.join(', ') || 'Not specified'}
Transit analysis: ${step.transitAnalysisPoints?.join(', ') || 'Not specified'}
Key indicators: ${step.keyIndicatorsToNote?.join(', ') || 'General analysis'}

RULES TO APPLY IN THIS STEP:
${rulesText}

EXPECTED OUTPUTS:
${step.potentialInterpretations?.join(', ') || 'General career analysis'}
`;
    }).join('\n')}

BIRTH CHART DATA:
${chartContext}

SPECIFIC EVALUATION TARGETS:
You must provide specific predictions for these metrics:
${validatedMetrics.map(metric => `- ${metric.metric}: Analyze ${metric.column} based on chart`).join('\n')}

${evaluationConfig.customRules && evaluationConfig.customRules.length > 0 ? `
ADDITIONAL CUSTOM RULES TO CONSIDER:
${evaluationConfig.customRules.map(rule => `- ${rule.description}`).join('\n')}
` : ''}

ANALYSIS REQUIREMENTS:
1. Follow each step of the framework systematically
2. Apply the specified rules for each step
3. Use the astrological data provided
4. Make specific predictions for the evaluation targets
5. Base your analysis on traditional Vedic astrology principles
6. Provide concrete, specific predictions rather than general statements

Execute the complete framework analysis and provide your conclusions.

At the end, provide your final results in this exact format with ONLY the requested fields:
RESULT: {
${validatedMetrics.map(metric => `  "${metric.metric}": "your specific prediction for ${metric.metric}"`).join(',\n')}
}`;

    console.log(`📜 Analysis prompt created with ${framework.analysisSteps?.length || 0} steps`);
    return prompt;
  }

  /**
   * Create chart context from dataset record
   */
  createChartContext(record) {
    const context = {
      basicInfo: {},
      planetaryPositions: {},
      houseAnalysis: {},
      additionalData: {}
    };

    Object.entries(record).forEach(([key, value]) => {
      const keyLower = key.toLowerCase();

      if (keyLower.includes('name') || keyLower.includes('date') || keyLower.includes('time') || keyLower.includes('place')) {
        context.basicInfo[key] = value;
      } else if (keyLower.includes('_sign') || keyLower.includes('_house') || keyLower.includes('_degree')) {
        context.planetaryPositions[key] = value;
      } else if (keyLower.includes('house_') && keyLower.includes('_sign')) {
        context.houseAnalysis[key] = value;
      } else if (keyLower.includes('ascendant')) {
        context.planetaryPositions[key] = value;
      } else {
        context.additionalData[key] = value;
      }
    });

    return `
BASIC INFO: ${JSON.stringify(context.basicInfo, null, 2)}
PLANETARY POSITIONS: ${JSON.stringify(context.planetaryPositions, null, 2)}
HOUSE ANALYSIS: ${JSON.stringify(context.houseAnalysis, null, 2)}`;
  }
  // ADDITIONAL DATA: ${JSON.stringify(context.additionalData, null, 2)} -> to be added if needed

  /**
   * Extract structured result from LLM response
   */
  extractStructuredResult(response) {
    try {
      // Ensure response is a string before substring/match
      if (typeof response !== 'string') {
        console.error(`❌ Response is not a string. Type: ${typeof response}`);
        return {
          error: 'LLM response is not a string',
          rawResponse: typeof response === 'object' ? JSON.stringify(response, null, 2) : String(response)
        };
      }

      console.log(`🔍 Extracting result from response: ${response}`);
      console.log(`🔍 Extracting result from response: ${response.substring(0, 200)}...`);

      // Look for RESULT: pattern with more flexible matching
      const resultMatch = response.match(/RESULT:\s*({[\s\S]*?})\s*(?:\n|$)/);
      if (resultMatch) {
        const jsonStr = resultMatch[1];
        console.log(`✅ Found RESULT pattern: ${jsonStr}`);
        return JSON.parse(jsonStr);
      }

      // Look for any JSON object at the end of the response
      const lines = response.split('\n');
      let jsonCandidate = '';
      let braceCount = 0;
      let foundStart = false;

      // Start from the end and work backwards to find complete JSON
      for (let i = lines.length - 1; i >= 0; i--) {
        const line = lines[i].trim();
        if (!line) continue;

        // Add line to candidate (prepend since we're going backwards)
        jsonCandidate = line + '\n' + jsonCandidate;

        // Count braces to find complete JSON
        for (const char of line) {
          if (char === '}') {
            braceCount++;
            foundStart = true;
          } else if (char === '{') {
            braceCount--;
          }
        }

        // If we have a complete JSON object, try to parse it
        if (foundStart && braceCount === 0) {
          try {
            const cleanJson = jsonCandidate.trim();
            console.log(`🔍 Attempting to parse JSON: ${cleanJson}`);
            return JSON.parse(cleanJson);
          } catch (parseError) {
            console.log(`❌ JSON parse failed: ${parseError.message}`);
            // Continue searching
            jsonCandidate = '';
            braceCount = 0;
            foundStart = false;
          }
        }
      }

      // Fallback: look for individual field patterns
      const fallbackResult = {};
      const fieldPatterns = [
        /["']?career_prediction["']?\s*:\s*["'](.*?)["']/i,
        /["']?gender_prediction["']?\s*:\s*["'](.*?)["']/i,
        /["']?personality_traits["']?\s*:\s*["'](.*?)["']/i,
        /["']?relationship_analysis["']?\s*:\s*["'](.*?)["']/i,
        /["']?marriage_timing["']?\s*:\s*["'](.*?)["']/i
      ];

      fieldPatterns.forEach(pattern => {
        const match = response.match(pattern);
        if (match) {
          const fieldName = pattern.source.match(/(\w+)_prediction|\w+_analysis|\w+_timing|\w+_traits/)[0];
          fallbackResult[fieldName] = match[1];
        }
      });

      if (Object.keys(fallbackResult).length > 0) {
        console.log(`✅ Extracted fields using fallback patterns: ${Object.keys(fallbackResult).join(', ')}`);
        return fallbackResult;
      }

      console.log(`❌ Could not extract structured result from response`);
      return {
        error: 'Could not extract structured result',
        rawResponse: response.substring(0, 500) + '...'
      };

    } catch (error) {
      console.error(`❌ Error extracting result: ${error.message}`);
      return {
        error: `Failed to parse result: ${error.message}`,
        rawResponse: typeof response === 'string'
          ? response.substring(0, 500) + '...'
          : JSON.stringify(response, null, 2)
      };
    }
  }

  /**
   * Compare LLM predictions with actual dataset values
   */
  compareWithDataset(predictions, actualRecord, validatedMetrics) {
    const comparison = {
      metricComparisons: [],
      correctPredictions: 0,
      totalPredictions: 0,
      overallAccuracy: 0
    };

    validatedMetrics.forEach(metric => {
      const predicted = predictions[metric.metric];
      const actual = actualRecord[metric.column];

      if (predicted && actual) {
        const isCorrect = this.compareValues(predicted, actual, metric.type);
        comparison.metricComparisons.push({
          metric: metric.metric,
          column: metric.column,
          predicted,
          actual,
          isCorrect,
          accuracy: isCorrect ? 100 : this.calculatePartialAccuracy(predicted, actual, metric.type)
        });

        if (isCorrect) comparison.correctPredictions++;
        comparison.totalPredictions++;
      }
    });

    comparison.overallAccuracy = comparison.totalPredictions > 0
      ? (comparison.correctPredictions / comparison.totalPredictions) * 100
      : 0;

    return comparison;
  }

  /**
   * Compare predicted vs actual values based on data type
   */
  compareValues(predicted, actual, dataType) {
    if (!predicted || !actual) return false;

    const predStr = String(predicted).toLowerCase().trim();
    const actualStr = String(actual).toLowerCase().trim();

    console.log(`🔍 Comparing: "${predStr}" vs "${actualStr}" (type: ${dataType})`);

    switch (dataType) {
      case 'text':
        // For text, check for keyword matches
        return this.checkTextMatch(predStr, actualStr);

      case 'list':
        // For lists (like categories), check for overlapping items
        return this.checkListMatch(predStr, actualStr);

      case 'date':
        // For timing predictions, check if within reasonable range
        return this.compareDatePredictions(predicted, actual);

      case 'numeric':
        // For numeric values, check for close matches
        return this.compareNumericValues(predicted, actual);

      default:
        // Default string comparison with some fuzzy matching
        return this.checkTextMatch(predStr, actualStr);
    }
  }

  /**
* Check text matching with keyword extraction
*/
  checkTextMatch(predicted, actual) {
    // Handle "cannot be determined" cases
    if (predicted.includes('cannot be determined') ||
      predicted.includes('not enough information') ||
      predicted.includes('insufficient data') ||
      predicted.includes('uncertain') ||
      predicted.includes('unclear')) {
      return false; // These should never match actual values
    }

    // Exact match
    if (predicted === actual) return true;

    // Check if one contains the other
    if (predicted.includes(actual) || actual.includes(predicted)) return true;

    // Extract keywords and check for matches
    const predKeywords = this.extractKeywords(predicted);
    const actualKeywords = this.extractKeywords(actual);

    if (predKeywords.length === 0 || actualKeywords.length === 0) {
      return false;
    }

    const matchCount = predKeywords.filter(keyword =>
      actualKeywords.some(actual => actual.includes(keyword) || keyword.includes(actual))
    ).length;

    // Calculate match ratio and apply stricter requirements
    const matchRatio = matchCount / Math.max(predKeywords.length, actualKeywords.length);
    const minMatches = Math.min(2, actualKeywords.length); // Require at least 2 keyword matches

    // Apply specificity check to reduce false positives from generic predictions
    const specificity = this.calculateSpecificity(predicted, actual);

    return matchRatio >= 0.4 && matchCount >= minMatches && specificity > 0.7;
  }

  /**
  * Calculate specificity to penalize generic predictions
  */
  calculateSpecificity(predicted, actual) {
    const predKeywords = this.extractCareerKeywords(predicted);
    const actualKeywords = this.extractCareerKeywords(actual);

    // Generic terms that should be penalized
    const genericTerms = ['creative', 'fields', 'various', 'general', 'potential', 'possible', 'likely'];
    const genericCount = predKeywords.filter(kw =>
      genericTerms.some(gt => kw.includes(gt))
    ).length;

    // Specific career terms that indicate precision
    const specificTerms = ['guitarist', 'vocalist', 'songwriter', 'instrumentalist', 'musician', 'entertainer'];
    const actualSpecificCount = actualKeywords.filter(kw =>
      specificTerms.some(st => kw.includes(st))
    ).length;

    const predSpecificCount = predKeywords.filter(kw =>
      specificTerms.some(st => kw.includes(st))
    ).length;

    // If actual has specific terms but prediction is generic, reduce score
    if (actualSpecificCount > 0 && genericCount > predSpecificCount) {
      return 0.5; // Reduce match strength for generic predictions
    }

    // If prediction is too generic overall, penalize
    if (genericCount > predKeywords.length * 0.5) {
      return 0.6; // Half strength for overly generic predictions
    }

    return 1.0; // Full strength for specific predictions
  }

  /**
   * Check list matching for categories/professions
   */
  checkListMatch(predicted, actual) {
    const predItems = predicted.split(/[,|;]/).map(s => s.trim().toLowerCase()).filter(s => s.length > 2);
    const actualItems = actual.split(/[,|;]/).map(s => s.trim().toLowerCase()).filter(s => s.length > 2);

    // Check for any overlapping items or keywords
    const matches = predItems.filter(predItem =>
      actualItems.some(actualItem => {
        // Direct match
        if (predItem === actualItem) return true;

        // Keyword matching for career categories
        const predKeywords = this.extractCareerKeywords(predItem);
        const actualKeywords = this.extractCareerKeywords(actualItem);

        return predKeywords.some(pk => actualKeywords.some(ak =>
          pk.includes(ak) || ak.includes(pk) || this.areRelatedCareerTerms(pk, ak)
        ));
      })
    );

    return matches.length > 0;
  }

  /**
   * Extract keywords from text
   */
  extractKeywords(text) {
    // Remove common words and extract meaningful terms
    const stopWords = ['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'is', 'are', 'was', 'were', 'be', 'been', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'can', 'must'];

    return text.split(/\s+/)
      .map(word => word.replace(/[^\w]/g, ''))
      .filter(word => word.length > 2 && !stopWords.includes(word));
  }

  /**
   * Extract career-related keywords
   */
  extractCareerKeywords(text) {
    const careerKeywords = [];

    // Music-related terms
    if (text.includes('music') || text.includes('song') || text.includes('instrument') || text.includes('vocal') || text.includes('guitar')) {
      careerKeywords.push('music', 'entertainment', 'creative', 'artistic');
    }

    // Entertainment terms
    if (text.includes('entertain') || text.includes('perform') || text.includes('artist')) {
      careerKeywords.push('entertainment', 'creative', 'artistic', 'performance');
    }

    // Business terms
    if (text.includes('business') || text.includes('executive') || text.includes('manage')) {
      careerKeywords.push('business', 'management', 'corporate');
    }

    // Creative terms
    if (text.includes('creative') || text.includes('design') || text.includes('art')) {
      careerKeywords.push('creative', 'artistic', 'design');
    }

    // Add the original keywords
    careerKeywords.push(...this.extractKeywords(text));

    return [...new Set(careerKeywords)]; // Remove duplicates
  }

  /**
   * Check if career terms are related
   */
  areRelatedCareerTerms(term1, term2) {
    const relatedTerms = {
      'music': ['song', 'instrument', 'vocal', 'guitar', 'artist', 'entertainment'],
      'entertainment': ['music', 'perform', 'artist', 'creative'],
      'creative': ['art', 'design', 'music', 'entertainment'],
      'business': ['corporate', 'management', 'executive'],
      'technical': ['engineering', 'technology', 'computer', 'software'],
      'communication': ['writing', 'journalism', 'media', 'speaking']
    };

    for (const [category, terms] of Object.entries(relatedTerms)) {
      if ((term1.includes(category) || terms.some(t => term1.includes(t))) &&
        (term2.includes(category) || terms.some(t => term2.includes(t)))) {
        return true;
      }
    }

    return false;
  }

  /**
   * Compare numeric values with tolerance
   */
  compareNumericValues(predicted, actual) {
    const predNum = parseFloat(predicted);
    const actualNum = parseFloat(actual);

    if (isNaN(predNum) || isNaN(actualNum)) return false;

    // Allow 10% tolerance for numeric values
    const tolerance = Math.abs(actualNum) * 0.1;
    return Math.abs(predNum - actualNum) <= tolerance;
  }

  /**
   * Calculate partial accuracy for close matches
   */
  calculatePartialAccuracy(predicted, actual, dataType) {
    if (!predicted || !actual) return 0;

    const predStr = String(predicted).toLowerCase().trim();
    const actualStr = String(actual).toLowerCase().trim();

    switch (dataType) {
      case 'list':
        return this.calculateListAccuracy(predStr, actualStr);
      case 'text':
        return this.calculateTextAccuracy(predStr, actualStr);
      case 'numeric':
        return this.calculateNumericAccuracy(predicted, actual);
      default:
        return this.calculateStringSimilarity(predStr, actualStr) * 100;
    }
  }

  /**
   * Calculate accuracy for list matching
   */
  calculateListAccuracy(predicted, actual) {
    const predItems = predicted.split(/[,|;]/).map(s => s.trim()).filter(s => s.length > 0);
    const actualItems = actual.split(/[,|;]/).map(s => s.trim()).filter(s => s.length > 0);

    if (predItems.length === 0 || actualItems.length === 0) return 0;

    let matches = 0;
    predItems.forEach(predItem => {
      actualItems.forEach(actualItem => {
        if (this.checkTextMatch(predItem, actualItem)) {
          matches++;
        }
      });
    });

    return Math.min(100, (matches / Math.max(predItems.length, actualItems.length)) * 100);
  }

  /**
   * Calculate accuracy for text matching
   */
  calculateTextAccuracy(predicted, actual) {
    // Check for keyword overlap
    const predKeywords = this.extractKeywords(predicted);
    const actualKeywords = this.extractKeywords(actual);

    if (predKeywords.length === 0 || actualKeywords.length === 0) {
      return this.calculateStringSimilarity(predicted, actual) * 100;
    }

    const matchingKeywords = predKeywords.filter(pk =>
      actualKeywords.some(ak => pk.includes(ak) || ak.includes(pk))
    );

    const keywordAccuracy = (matchingKeywords.length / Math.max(predKeywords.length, actualKeywords.length)) * 100;
    const stringAccuracy = this.calculateStringSimilarity(predicted, actual) * 100;

    // Return the higher of keyword or string similarity
    return Math.max(keywordAccuracy, stringAccuracy);
  }

  /**
   * Calculate accuracy for numeric values
   */
  calculateNumericAccuracy(predicted, actual) {
    const predNum = parseFloat(predicted);
    const actualNum = parseFloat(actual);

    if (isNaN(predNum) || isNaN(actualNum)) return 0;

    const difference = Math.abs(predNum - actualNum);
    const range = Math.max(Math.abs(actualNum), 1); // Avoid division by zero

    // Calculate accuracy as inverse of relative error
    const relativeError = difference / range;
    return Math.max(0, (1 - relativeError) * 100);
  }

  /**
   * Helper methods for data type detection
   */
  isDateColumn(column, value) {
    return column.toLowerCase().includes('date') || /^\d{4}-\d{2}-\d{2}/.test(value);
  }

  isTimeColumn(column, value) {
    return column.toLowerCase().includes('time') || /^\d{1,2}:\d{2}/.test(value);
  }

  isNumericColumn(column, value) {
    return !isNaN(value) && !isNaN(parseFloat(value));
  }

  isListColumn(column, value) {
    return (value && (value.includes('|') || value.includes(','))) ||
      column.toLowerCase().includes('categories') ||
      column.toLowerCase().includes('relationships');
  }

  /**
   * Validate selected metrics against dataset
   */
  validateMetrics(selectedMetrics, dataset) {
    return selectedMetrics.filter(metric =>
      dataset.columns.includes(metric.column)
    );
  }

  /**
   * Calculate overall metric results
   */
  calculateMetricResults(recordResults, validatedMetrics) {
    const metricResults = {};

    validatedMetrics.forEach(metric => {
      const metricData = {
        metric: metric.metric,
        column: metric.column,
        totalTests: 0,
        correctPredictions: 0,
        accuracy: 0,
        examples: []
      };

      recordResults.forEach(result => {
        if (result.comparison && result.comparison.metricComparisons) {
          const metricComparison = result.comparison.metricComparisons.find(
            mc => mc.metric === metric.metric
          );

          if (metricComparison) {
            metricData.totalTests++;
            if (metricComparison.isCorrect) {
              metricData.correctPredictions++;
            }

            metricData.examples.push({
              record: result.recordName,
              predicted: metricComparison.predicted,
              actual: metricComparison.actual,
              isCorrect: metricComparison.isCorrect
            });
          }
        }
      });

      metricData.accuracy = metricData.totalTests > 0
        ? (metricData.correctPredictions / metricData.totalTests) * 100
        : 0;

      metricResults[metric.metric] = metricData;
    });

    return metricResults;
  }

  /**
   * Calculate evaluation summary
   */
  calculateEvaluationSummary(results) {
    const summary = {
      totalRecords: results.totalRecords,
      successfulAnalyses: results.recordResults.filter(r => !r.error).length,
      failedAnalyses: results.recordResults.filter(r => r.error).length,
      overallAccuracy: 0,
      averageAccuracy: 0,
      topPerformingMetrics: [],
      lowPerformingMetrics: []
    };

    // Calculate averages
    const accuracies = results.recordResults
      .filter(r => !r.error)
      .map(r => r.accuracy);

    summary.averageAccuracy = accuracies.length > 0
      ? accuracies.reduce((a, b) => a + b, 0) / accuracies.length
      : 0;

    // Metric performance
    const metricAccuracies = Object.values(results.metricResults || {})
      .map(m => ({ metric: m.metric, accuracy: m.accuracy }))
      .sort((a, b) => b.accuracy - a.accuracy);

    summary.topPerformingMetrics = metricAccuracies.slice(0, 3);
    summary.lowPerformingMetrics = metricAccuracies.slice(-3);
    summary.overallAccuracy = summary.averageAccuracy;

    return summary;
  }

  /**
   * Helper methods
   */
  calculateStringSimilarity(str1, str2) {
    const maxLength = Math.max(str1.length, str2.length);
    if (maxLength === 0) return 1;

    const distance = this.levenshteinDistance(str1, str2);
    return (maxLength - distance) / maxLength;
  }

  levenshteinDistance(str1, str2) {
    const matrix = Array(str2.length + 1).fill().map(() => Array(str1.length + 1).fill(0));

    for (let i = 0; i <= str1.length; i++) matrix[0][i] = i;
    for (let j = 0; j <= str2.length; j++) matrix[j][0] = j;

    for (let j = 1; j <= str2.length; j++) {
      for (let i = 1; i <= str1.length; i++) {
        const substitution = matrix[j - 1][i - 1] + (str1[i - 1] === str2[j - 1] ? 0 : 1);
        matrix[j][i] = Math.min(
          matrix[j][i - 1] + 1,
          matrix[j - 1][i] + 1,
          substitution
        );
      }
    }

    return matrix[str2.length][str1.length];
  }

  compareDatePredictions(predicted, actual) {
    // Implementation for comparing date predictions
    // This could check if prediction is within a reasonable timeframe
    try {
      const predDate = new Date(predicted);
      const actualDate = new Date(actual);
      const diffMonths = Math.abs(predDate.getTime() - actualDate.getTime()) / (1000 * 60 * 60 * 24 * 30);
      return diffMonths <= 12; // Within 1 year is considered accurate
    } catch {
      return false;
    }
  }

  /**
   * Public methods for accessing results
   */
  getEvaluationResults(evaluationId) {
    return this.evaluationResults.get(evaluationId);
  }

  getAllEvaluationResults() {
    return Array.from(this.evaluationResults.values());
  }

  getAvailableDatasets() {
    return Array.from(this.loadedDatasets.values()).map(dataset => ({
      name: dataset.name,
      recordCount: dataset.recordCount,
      columns: dataset.columns,
      columnTypes: dataset.columnTypes,
      availableMetrics: this.identifyAvailableMetrics(dataset.columnTypes),
      loadedAt: dataset.loadedAt
    }));
  }

  clearEvaluationResults(olderThanHours = 24) {
    const cutoffTime = Date.now() - (olderThanHours * 60 * 60 * 1000);

    for (const [id, result] of this.evaluationResults.entries()) {
      if (new Date(result.startTime).getTime() < cutoffTime) {
        this.evaluationResults.delete(id);
      }
    }
  }
}

module.exports = new FrameworkEvaluationService();