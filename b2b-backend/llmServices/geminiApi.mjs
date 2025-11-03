// geminiApi.mjs
// Enhanced module with better rule assignment logic for astrological content processing
import { 
  EXTRACTION_PROMPT, 
  RULE_VALIDATION_PROMPT, 
  DUPLICATE_DETECTION_PROMPT,
  RULE_ASSIGNMENT_PROMPT
} from './promptTemplates.mjs';
import { GoogleGenAI } from "@google/genai";
import { GoogleGenerativeAI } from "@google/generative-ai";

/**
 * Enhanced prompt template for better rule assignment
 */
const ENHANCED_EXTRACTION_PROMPT = `
You are an expert system for extracting structured astrological knowledge. Analyze the following text and extract astrological rules, principles, and frameworks with high precision. IMPORTANTLY, when extracting frameworks, you must assign relevant rules to each step.

Input text to analyze:
{content}

CRITICAL INSTRUCTIONS FOR RULE ASSIGNMENT:
1. First extract ALL astrological rules from the text
2. Give each rule a unique, descriptive rule_id (e.g., "marriage_timing_jupiter_7th", "career_10th_lord_strength")
3. When creating framework steps, identify which extracted rules are applicable to each step
4. Assign rules to steps based on:
   - Thematic relevance (marriage rules go to marriage analysis steps)
   - Astrological factors overlap (same houses, planets, aspects)
   - Logical analysis sequence (basic checks before advanced techniques)
   - Timing considerations (rules for different life periods)

RULE ASSIGNMENT LOGIC:
- Each step should have 2-8 relevant rules assigned (not too few, not overwhelming)
- Rules can be assigned to multiple steps if they serve different purposes
- Prioritize rules that directly relate to the step's analysis focus
- Include both positive and negative indicator rules where applicable
- Consider the step's complexity level when assigning rules

QUALITY CHECKS:
- Ensure rule_ids are consistent between extraction and assignment
- Verify each assigned rule actually exists in the extracted_rules array
- Check that rule assignments make logical astrological sense
- Avoid orphaned rules (rules that aren't assigned to any step)

Return a clean JSON object with this exact structure:   
{
  "extracted_rules": [
    {
      "rule_id": "descriptive_unique_identifier",
      "category": "prediction|analysis|technique|principle",
      "sub_category": "string",
      "houses_involved": ["1", "2", "3", ...],
      "planets_involved": ["Sun", "Moon", "Mars", ...], 
      "lagnas_involved": ["Lagna", "Chandra Lagna", ...],
      "condition": "precise_condition_statement",       
      "effect": "precise_effect_statement",
      "related_questions": ["question1", "question2"],  
      "tags": ["tag1", "tag2"]
    }
  ],
  "analysis_framework": {
    "title": "string",
    "category": "string",
    "description": "string", 
    "main_question_addressed": "string",
    "key_astrological_factors_summary": ["factor1", "factor2"],
    "analysis_steps": [
      {
        "step_number": 1,
        "step_title": "string",
        "description": "string",
        "charts_to_examine": ["D-1", "D-9"],
        "houses_to_examine": ["1", "2", "3"],
        "planets_to_examine": ["Sun", "Moon"],
        "yogas_to_check": ["yoga1", "yoga2"],
        "aspects_to_consider": ["conjunction", "opposition"],
        "dasha_analysis_points": ["point1", "point2"],
        "transit_analysis_points": ["point1", "point2"],
        "ashtakvarga_considerations": ["consideration1"],
        "compatibility_checks": ["check1", "check2"],
        "additional_techniques_to_apply": ["technique1"],
        "key_indicators_to_note": ["indicator1", "indicator2"],
        "potential_interpretations": ["interpretation1", "interpretation2"],
        "assigned_rule_ids": ["rule_id_1", "rule_id_2", "rule_id_3"]
      }
    ],
    "complexity_level": "Beginner|Intermediate|Advanced",
    "tags": ["tag1", "tag2"]
  },
  "meta_information": {
    "source_type": "book|article|manuscript|traditional_text|consultation_notes|other",
    "confidence_level": 0.95,
    "extraction_notes": "string",
    "rule_assignment_summary": "brief summary of how rules were assigned to steps"
  }
}`;

/**
 * Call Google's Gemini API to process text with enhanced rule assignment logic
 * @param {string} content - The astrological content to process
 * @param {Object} options - Configuration options
 * @returns {Promise<Object>} - Parsed JSON result from Gemini with rule assignments
 */
async function callGeminiApi(content, options = {}) {
  const {
    apiKey = process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY,
    model = process.env.GEMINI_MODEL || "gemini-2.0-flash",
    temperature = 0.2,
    maxOutputTokens = 6000, // Increased for more complex responses
    prompt = ENHANCED_EXTRACTION_PROMPT
  } = options;

  console.log("🔑 Using Gemini API Key:", apiKey ? "[HIDDEN]" : "❌ Not Provided");
  console.log("⚙️ Gemini model:", model);
  console.log("🔥 Temperature:", temperature);
  console.log("📏 Max Output Tokens:", maxOutputTokens);

  if (!apiKey) {
    throw new Error('API key is required. Provide it in options or set GOOGLE_API_KEY environment variable.');
  }

  try {
    // Initialize the Gemini API
    const genAI = new GoogleGenAI(apiKey);

    // Prepare the enhanced prompt
    const finalPrompt = typeof prompt === 'function' 
      ? prompt(content) 
      : (prompt || ENHANCED_EXTRACTION_PROMPT).replace('{content}', content);

    console.log("📨 Sending enhanced prompt to Gemini for rule extraction and assignment");

    // Generate content with the proper structure
    const result = await genAI.models.generateContent({
      contents: [{ role: "user", parts: [{ text: finalPrompt }] }],
      model: model,
      generationConfig: {
        temperature,
        maxOutputTokens,
        topK: 40,
        topP: 0.95,
      }
    });

    // Process the response
    if (!result) {
      throw new Error('Empty response from Gemini API');
    }

    const text = result.text;
    if (!text) {
      throw new Error('No text generated from Gemini API');
    }
    console.log("📝 Raw Response Text received");
    console.log(text);

    // Clean and parse JSON response
    let jsonStr = text;
    if (text.includes('```json') || text.includes('```')) {
      jsonStr = text.replace(/```json\n?|```/g, '').trim();
    }

    try {
      const parsed = JSON.parse(jsonStr);
      
      // Validate and enhance the response
      const validatedResponse = validateAndEnhanceResponse(parsed);
      
      // Map source_type to allowed enum values
      if (validatedResponse.meta_information && validatedResponse.meta_information.source_type) {
        const sourceTypeMapping = {
          'article': 'article',
          'book': 'book',
          'manuscript': 'manuscript',
          'consultation': 'consultation_notes',
          'traditional_text': 'traditional_text',
          'default': 'other'
        };
        
        const originalSourceType = validatedResponse.meta_information.source_type;
        validatedResponse.meta_information.source_type = sourceTypeMapping[originalSourceType] || 'other';
        
        console.log(`Mapped source_type from '${originalSourceType}' to '${validatedResponse.meta_information.source_type}'`);
      }
      
      console.log("✅ Parsed and validated JSON Result with rule assignments");
      console.log(`Validated Response: ${JSON.stringify(validatedResponse,null,2)}`);
      return validatedResponse;
    } catch (parseError) {
      console.error('JSON Parse Error:', parseError);
      throw new Error(`Failed to parse Gemini response as JSON: ${parseError.message}\nRaw text: ${text}`);
    }

  } catch (error) {
    console.error('Gemini API Error:', error);
    throw error;
  }
}

/**
 * Validate and enhance the LLM response to ensure rule assignments are correct
 * @param {Object} response - The parsed LLM response
 * @returns {Object} - Validated and enhanced response
 */
function validateAndEnhanceResponse(response) {
  console.log("🔍 Validating rule assignments in LLM response");
  
  if (!response.extracted_rules || !Array.isArray(response.extracted_rules)) {
    console.warn("⚠️ No extracted_rules found or invalid format");
    response.extracted_rules = [];
  }

  if (!response.analysis_framework) {
    console.log("ℹ️ No analysis framework in response");
    return response;
  }

  // Create a set of available rule IDs
  const availableRuleIds = new Set(response.extracted_rules.map(rule => rule.rule_id));
  console.log(`📋 Available rule IDs: ${Array.from(availableRuleIds).join(', ')}`);

  // Validate and clean up rule assignments in each step
  if (response.analysis_framework.analysis_steps && Array.isArray(response.analysis_framework.analysis_steps)) {
    response.analysis_framework.analysis_steps.forEach((step, index) => {
      if (!step.assigned_rule_ids) {
        step.assigned_rule_ids = [];
        console.log(`⚠️ Step ${step.step_number} had no assigned_rule_ids, initialized empty array`);
        return;
      }

      // Filter out invalid rule IDs
      const originalCount = step.assigned_rule_ids.length;
      step.assigned_rule_ids = step.assigned_rule_ids.filter(ruleId => {
        if (availableRuleIds.has(ruleId)) {
          return true;
        } else {
          console.warn(`⚠️ Step ${step.step_number}: Rule ID '${ruleId}' not found in extracted rules`);
          return false;
        }
      });

      const filteredCount = step.assigned_rule_ids.length;
      if (filteredCount !== originalCount) {
        console.log(`🧹 Step ${step.step_number}: Cleaned up rule assignments (${originalCount} → ${filteredCount})`);
      }

      console.log(`✅ Step ${step.step_number}: ${filteredCount} valid rule assignments`);
    });
  }

  // Check for orphaned rules (rules not assigned to any step)
  const assignedRuleIds = new Set();
  if (response.analysis_framework.analysis_steps) {
    response.analysis_framework.analysis_steps.forEach(step => {
      step.assigned_rule_ids.forEach(ruleId => assignedRuleIds.add(ruleId));
    });
  }

  const orphanedRules = response.extracted_rules.filter(rule => !assignedRuleIds.has(rule.rule_id));
  if (orphanedRules.length > 0) {
    console.warn(`⚠️ Found ${orphanedRules.length} orphaned rules:`, orphanedRules.map(r => r.rule_id));
    // Could auto-assign orphaned rules to relevant steps here if needed
  }

  // Add assignment summary to meta information
  if (!response.meta_information) {
    response.meta_information = {};
  }
  
  response.meta_information.rule_assignment_summary = 
    `${response.extracted_rules.length} rules extracted, ` +
    `${assignedRuleIds.size} assigned to framework steps, ` +
    `${orphanedRules.length} orphaned rules`;

  console.log("✅ Response validation complete");
  return response;
}

/**
 * Call Google's Gemini API to process text and stream the response.
 * @param {string} content - The astrological content to process (the full prompt)
 * @param {Object} options - Configuration options
 * @returns {AsyncGenerator<string>} - An async generator that yields text chunks.
 */
async function* callGeminiApiStream(content, options = {}) {
  const {
    apiKey = process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY,
    model = process.env.GEMINI_MODEL || "gemini-2.0-flash",
    temperature = 0.7,
    maxOutputTokens = 4000,
  } = options;

  if (!apiKey) {
    throw new Error('API key is required for streaming.');
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const generationConfig = {
      temperature,
      maxOutputTokens,
      topK: 40,
      topP: 0.95,
    };

    const generativeModel = genAI.getGenerativeModel({ model, generationConfig });
    
    const result = await generativeModel.generateContentStream(content);

    for await (const chunk of result.stream) {
      const chunkText = chunk.text();
      if (chunkText) {
        yield chunkText;
      }
    }
  } catch (error) {
    console.error('Gemini API Streaming Error:', error);
    throw new Error(`Failed to stream response from Gemini: ${error.message}`);
  }
}

/**
 * Enhanced agent-specific API call with rule assignment capabilities
 * @param {string} content - The content to process
 * @param {Object} options - Configuration options
 * @returns {Promise<string>} - Raw text response
 */
async function callGeminiApiForAgent(content, options = {}) {
  const {
    apiKey = process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY,
    model = process.env.GEMINI_MODEL || "gemini-2.0-flash",
    temperature = 0.2,
    maxOutputTokens = 4000,
    prompt 
  } = options;

  console.log("🔑 Using Gemini API Key:", apiKey ? "[HIDDEN]" : "❌ Not Provided");
  console.log("⚙️ Gemini model:", model);
  console.log("🔥 Temperature:", temperature);
  console.log("📏 Max Output Tokens:", maxOutputTokens);

  if (!apiKey) {
    throw new Error('API key is required. Provide it in options or set GOOGLE_API_KEY environment variable.');
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const finalPrompt = content;

    const result = await genAI.getGenerativeModel({ model }).generateContent(finalPrompt);

    const response = await result.response;
    const text = response.text();
    
    if (!text) {
      throw new Error('No text generated from Gemini API');
    }

    return text;
  } catch (error) {
    console.error('Gemini API Error:', error);
    throw error;
  }
}

/**
 * General Gemini API call for custom prompts (used by evaluation system)
 * @param {string} customPrompt - The custom prompt to send to Gemini
 * @param {Object} options - Configuration options
 * @returns {Promise<Object|string>} - Parsed JSON response or raw text
 */
export const callGeminiApiCustom = async (customPrompt, options = {}) => {
  const {
    apiKey = process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY,
    model = process.env.GEMINI_MODEL || "gemini-2.0-flash",
    temperature = 0.1,
    maxOutputTokens = 3000,
    responseType = 'json' // 'json' or 'text'
  } = options;

  if (!apiKey) {
    throw new Error('API key is required. Provide it in options or set GOOGLE_API_KEY/GEMINI_API_KEY env variable.');
  }

  try {
    console.log("🔑 Using Gemini API Key:", "[HIDDEN]");
    console.log("⚙️ Gemini model:", model);
    console.log("🔥 Temperature:", temperature);
    console.log("📏 Max Output Tokens:", maxOutputTokens);
    console.log(`📨 Sending custom prompt (${customPrompt.length} chars)`);

    const genAI = new GoogleGenerativeAI(apiKey);
    const geminiModel = genAI.getGenerativeModel({
      model,
      generationConfig: {
        temperature,
        maxOutputTokens,
        responseMimeType: responseType === 'json' ? 'application/json' : 'text/plain'
      }
    });

    const result = await geminiModel.generateContent(customPrompt);
    const response = await result.response;
    const text = response.text();

    console.log(`✅ Gemini API response received (${text?.length || 0} chars)`);

    // Try parsing as JSON if expected
    if (responseType === 'json') {
      try {
        const parsed = JSON.parse(text);
        console.log("📦 Parsed JSON:", JSON.stringify(parsed, null, 2));
        return parsed;
      } catch (parseErr) {
        console.warn('⚠️ Failed to parse JSON. Returning raw text.');
        return { rawResponse: text };
      }
    }

    return text;

  } catch (error) {
    console.error('❌ Error calling Gemini API with custom prompt:', error);
    throw new Error(`Gemini API call failed: ${error.message}`);
  }
};


/**
 * Specialized function to assign rules to existing framework steps
 * @param {Object} framework - The framework object
 * @param {Array} availableRules - Array of available rules
 * @returns {Promise<Object>} - Updated framework with rule assignments
 */
async function assignRulesToFrameworkSteps(framework, availableRules, options = {}) {
  const {
    apiKey = process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY,
    model = process.env.GEMINI_MODEL || "gemini-2.0-flash",
    temperature = 0.1,
    maxOutputTokens = 3000,
  } = options;

  console.log(`🔗 Assigning rules to framework: ${framework.title}`);

  if (!availableRules || availableRules.length === 0) {
    console.warn("⚠️ No available rules provided for assignment");
    return framework;
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);

    // Create assignment prompt
    const assignmentPrompt = `
You are an expert astrological analyst. Given the following analysis framework and available rules, assign the most relevant rules to each framework step.

Framework Title: ${framework.title}
Framework Category: ${framework.category}
Main Question: ${framework.mainQuestionAddressed}

Analysis Steps:
${framework.analysisSteps.map((step, index) => `
Step ${step.stepNumber}: ${step.stepTitle}
Description: ${step.description}
Houses to examine: ${step.housesToExamine.join(', ')}
Planets to examine: ${step.planetsToExamine.join(', ')}
Current assigned rules: ${step.rulesToApplyRef.length}
`).join('\n')}

Available Rules:
${availableRules.map(rule => `
Rule ID: ${rule.ruleId || rule._id}
Category: ${rule.category}
Sub-category: ${rule.subCategory || 'N/A'}
Houses: ${rule.housesInvolved.join(', ')}
Planets: ${rule.planetsInvolved.join(', ')}
Condition: ${rule.conditionDescription}
Effect: ${rule.effectDescription}
Tags: ${rule.tags.join(', ')}
`).join('\n')}

Instructions:
1. Analyze each framework step's focus and requirements
2. Match rules based on astrological factors (houses, planets, aspects)
3. Consider thematic relevance (marriage rules for marriage steps)
4. Assign 2-6 most relevant rules per step
5. Rules can be assigned to multiple steps if applicable
6. Prioritize rules that enhance the step's analysis capability

Return JSON with this structure:
{
  "assignments": {
    "1": ["rule_id_1", "rule_id_2"],
    "2": ["rule_id_3", "rule_id_4"],
    ...
  },
  "reasoning": {
    "1": "explanation for step 1 assignments",
    "2": "explanation for step 2 assignments",
    ...
  }
}`;

    const result = await genAI.getGenerativeModel({ model }).generateContent(assignmentPrompt);
    const response = await result.response;
    const text = response.text();

    // Parse the assignment response
    let assignmentData;
    try {
      const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/) || text.match(/{[\s\S]*}/);
      const jsonStr = jsonMatch ? jsonMatch[1] || jsonMatch[0] : text;
      assignmentData = JSON.parse(jsonStr);
    } catch (parseError) {
      console.error('Failed to parse assignment response:', parseError);
      return framework;
    }

    // Apply assignments to framework
    if (assignmentData.assignments) {
      const ruleMap = new Map(availableRules.map(rule => [rule.ruleId || rule._id.toString(), rule._id]));

      framework.analysisSteps.forEach(step => {
        const stepAssignments = assignmentData.assignments[step.stepNumber.toString()];
        if (stepAssignments && Array.isArray(stepAssignments)) {
          const validRuleIds = stepAssignments
            .filter(ruleId => ruleMap.has(ruleId))
            .map(ruleId => ruleMap.get(ruleId));
          
          step.rulesToApplyRef = validRuleIds;
          console.log(`✅ Step ${step.stepNumber}: Assigned ${validRuleIds.length} rules`);
          
          if (assignmentData.reasoning && assignmentData.reasoning[step.stepNumber.toString()]) {
            console.log(`   📝 Reasoning: ${assignmentData.reasoning[step.stepNumber.toString()]}`);
          }
        }
      });
    }

    console.log("✅ Rule assignment completed");
    return framework;

  } catch (error) {
    console.error('Error in rule assignment:', error);
    return framework;
  }
}

/**
 * Original callLLMApi function signature maintained for backward compatibility
 * @param {string} content - The content to process
 * @returns {Promise<Object>} - Parsed JSON result
 */
async function callLLMApi(content) {
  console.log("🔁 callLLMApi called with content");
  return callGeminiApi(content, {
    apiKey: process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY || process.env.LLM_API_KEY,
    model: process.env.GEMINI_MODEL || "gemini-2.0-flash"
  });
}

/**
 * Get the Gemini API function for use in other services
 * @returns {Function} - The callGeminiApi function
 */
function getGeminiApi() {
  return callGeminiApi;
}

export { 
  callGeminiApi, 
  callGeminiApiStream,
  callGeminiApiForAgent,
  assignRulesToFrameworkSteps,
  callLLMApi, 
  getGeminiApi,
  ENHANCED_EXTRACTION_PROMPT
};