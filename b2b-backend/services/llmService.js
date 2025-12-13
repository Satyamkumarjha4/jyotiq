// import axios from 'axios';
const axios = require('axios');


// Duplicate detection prompt to find similar rules
const DUPLICATE_DETECTION_PROMPT = `
You are an expert astrological rule analyzer. Determine if the following new rule is semantically equivalent or highly similar to any existing rules in our database.

New rule:
Category: {new_category}
Condition: {new_condition}
Effect: {new_effect}

Existing rules:
{existing_rules}

Return a JSON response in this exact format:
{
  "is_duplicate": true|false, 
  "duplicate_rule_id": "id of duplicate rule or null",
  "similarity_score": 0.0-1.0,
  "reasoning": "explanation of why rules are/aren't duplicates"
}
`;
/**
 * Call the LLM API to process astrological text.
 * @param {string} content - The raw astrological text to analyze.
 * @returns {Promise<Object>} - Parsed JSON response from the LLM.
 */
const { GoogleGenerativeAI } = require("@google/generative-ai");
// import { GoogleGenerativeAI } from "@google/generative-ai";

// Initialize Gemini AI (gracefully handle missing API key)
let genAI = null;
try {
  if (process.env.GEMINI_API_KEY) {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  } else {
    console.warn('[GEMINI] GEMINI_API_KEY not set. Gemini API will be disabled.');
  }
} catch (error) {
  console.warn('[GEMINI] Failed to initialize Gemini AI:', error.message);
}

const callLLMApi = async (content) => {
    if (!genAI) {
      throw new Error('Gemini API not initialized. Please set GEMINI_API_KEY environment variable.');
    }
    
    const model = genAI.getGenerativeModel({ model: process.env.GEMINI_MODEL || 'gemini-pro' });

    const result = await model.generateContent(content);
    const llmResponse = result.response.text();

    const jsonMatch = llmResponse.match(/```json\n([\s\S]*?)\n```/) || llmResponse.match(/{[\s\S]*}/);

    const jsonString = jsonMatch ? jsonMatch[1] || jsonMatch[0] : llmResponse;

    return JSON.parse(jsonString);
};


// const callLLMApi = async (content) => {
//   try {
//     // Use the LLM prompt we designed earlier
//     const prompt = `
//     You are a specialized assistant for extracting structured astrological knowledge from text. Your task is to convert astrological texts, rules, and insights into a structured format for database storage.

//     Analyze the following astrological text carefully and extract rules, principles, or insights within it:

//     ${content}

//     Return the extracted data in JSON format following this structure:
//     {
//       "extracted_rules": [
//         {
//           "rule_id": "string or number",
//           "category": "string",
//           "sub_category": "string or null",
//           "houses_involved": ["array of strings"],
//           "planets_involved": ["array of strings"],
//           "lagnas_involved": ["array of strings or null"],
//           "condition": "string",
//           "effect": "string",
//           "related_questions": ["array of strings or null"],
//           "tags": ["array of strings"]
//         }
//       ],
//       "meta_information": {
//         "source_type": "book/manuscript/consultation notes",
//         "confidence_level": "number between 0-1",
//         "extraction_notes": "string or null"
//       }
//     }

//     If the text contains a step-by-step analysis framework, also include:
//     {
//       "analysis_framework": {
//         "title": "string",
//         "category": "string",
//         "main_question": "string",
//         "client_profile": "string",
//         "analysis_steps": [
//           {
//             "step_number": "number",
//             "description": "string",
//             "chart": "string",
//             "houses_to_examine": ["array of strings"],
//             "planets_to_examine": ["array of strings"],
//             "aspects_to_consider": ["array of strings"],
//             "conditions_to_look_for": ["array of strings"],
//             "interpretations": ["array of strings"]
//           }
//         ],
//         "tags": ["array of strings"]
//       }
//     }

//     Only return the JSON, no other text.
//     `;

//     // Call your LLM API (e.g., OpenAI, Claude, etc.)
//     const response = await axios.post(process.env.LLM_API_ENDPOINT, {
//       model: process.env.LLM_MODEL, // e.g., "claude-3-opus-20240229"
//       messages: [
//         { role: "user", content: prompt }
//       ],
//       max_tokens: 4000,
//       temperature: 0.2 // Lower temperature for more deterministic outputs
//     }, {
//       headers: {
//         'Authorization': `Bearer ${process.env.LLM_API_KEY}`,
//         'Content-Type': 'application/json'
//       }
//     });

//     // Extract and parse the JSON from the LLM response
//     const llmResponse = response.data.content || response.data.choices[0].message.content;

//     // Extract JSON from the response (in case LLM returns text with JSON)
//     const jsonMatch = llmResponse.match(/```json\n([\s\S]*?)\n```/) ||
//       llmResponse.match(/{[\s\S]*}/);

//     const jsonString = jsonMatch ? jsonMatch[1] || jsonMatch[0] : llmResponse;
//     return JSON.parse(jsonString);
//   } catch (error) {
//     console.error('Error calling LLM API:', error);
//     throw new Error('Failed to process with LLM: ' + error.message);
//   }
// };

/**
 * Wrapper for the Gemini API integration.
 * @param {string} content - The raw text to analyze.
 * @returns {Promise<Object>} - Parsed response from the Gemini API.
 */
let callGeminiApi;   // For AKS - breaking NLP into valid rules and framework
let callGeminiApiForAgent; // For Agent - topic wise agents use this service
let callGeminiApiStream; // For streaming responses
let callGeminiApiCustom;
const initGeminiApi = async () => {
  try {
    // Check if Gemini API key is configured
    if (!process.env.GEMINI_API_KEY) {
      console.warn('⚠️  GEMINI_API_KEY not set. Gemini API will be disabled.');
      console.warn('   Set GEMINI_API_KEY in your .env file to enable Gemini features.');
      return;
    }

    // Verify genAI was initialized
    if (!genAI) {
      console.warn('⚠️  Gemini AI client not initialized. Gemini API will be disabled.');
      return;
    }

    const module = await import('../llmServices/geminiApi.mjs');
    callGeminiApi = module.callGeminiApi;
    callGeminiApiForAgent = module.callGeminiApiForAgent;
    callGeminiApiStream = module.callGeminiApiStream;
    callGeminiApiCustom = module.callGeminiApiCustom;
    console.log('✅ Gemini API initialized');
  } catch (error) {
    console.warn('⚠️  Failed to initialize Gemini API:', error.message);
    console.warn('   Server will continue without Gemini features.');
    // Don't throw - allow server to start without Gemini
  }
};

/**
 * Check if a rule matches any blacklisted patterns
 * @param {Object} rule - The rule object to check
 * @param {Array} blacklistedPatterns - Array of blacklisted rule patterns
 * @returns {Object} - Result with isBlacklisted flag and reason
 */
async function checkBlacklistedRule(rule, blacklistedPatterns) {
  console.log("🚫 Checking rule against blacklist patterns:", {
    category: rule.category,
    condition: rule.condition,
    effect: rule.effect
  });

  if (!blacklistedPatterns || blacklistedPatterns.length === 0) {
    console.log("✅ No blacklisted patterns provided.");
    return { isBlacklisted: false };
  }

  for (const pattern of blacklistedPatterns) {
    console.log("🧩 Checking pattern:", pattern);

    if (pattern.category && rule.category.toLowerCase().includes(pattern.category.toLowerCase())) {
      console.log("🔍 Category match found:", pattern.category);

      if (pattern.conditionPattern && rule.condition &&
        rule.condition.toLowerCase().includes(pattern.conditionPattern.toLowerCase())) {
        console.log("❗ Blacklisted due to condition pattern match.");
        return {
          isBlacklisted: true,
          reason: pattern.reason || "Matches blacklisted condition pattern",
          pattern: pattern
        };
      }

      if (pattern.effectPattern && rule.effect &&
        rule.effect.toLowerCase().includes(pattern.effectPattern.toLowerCase())) {
        console.log("❗ Blacklisted due to effect pattern match.");
        return {
          isBlacklisted: true,
          reason: pattern.reason || "Matches blacklisted effect pattern",
          pattern: pattern
        };
      }
    }
  }

  console.log("🧠 Running LLM validation for rule:", rule.category);
  try {
    const validationPrompt = RULE_VALIDATION_PROMPT
      .replace('{category}', rule.category)
      .replace('{condition}', rule.condition)
      .replace('{effect}', rule.effect);

    const validationResult = await callGeminiApi(validationPrompt, {
      temperature: 0.1,
      maxOutputTokens: 1000
    });

    console.log("🤖 LLM validation result:", validationResult);

    if (validationResult && !validationResult.is_valid) {
      console.log("❗ Rule flagged by LLM as invalid.");
      return {
        isBlacklisted: true,
        reason: `LLM Validation: ${validationResult.issues?.join(', ') || 'Invalid rule'}`,
        suggestion: validationResult.suggestion,
        confidence: validationResult.confidence
      };
    }

    return { isBlacklisted: false };
  } catch (error) {
    console.error("⚠️ Error during LLM rule validation:", error.message);
    return { isBlacklisted: false, validationError: error.message };
  }
}

async function findExactDuplicateRule(rule, existingRules) {
  console.log("🔍 Checking for duplicate rule:", {
    category: rule.category,
    condition: rule.condition,
    effect: rule.effect
  });

  if (!existingRules || existingRules.length === 0) {
    console.log("✅ No existing rules to compare.");
    return { isDuplicate: false };
  }

  for (const existingRule of existingRules) {
    if (rule.condition === existingRule.condition && rule.effect === existingRule.effect) {
      console.log("📌 Exact match found:", existingRule);
      return {
        isDuplicate: true,
        matchedRule: existingRule,
        reason: "Exact text match on condition and effect",
        similarityScore: 1.0
      };
    }

    const normalizeText = (text) =>
      (text || "").toLowerCase().trim().replace(/\s+/g, ' ');

    if (normalizeText(rule.condition) === normalizeText(existingRule.condition) &&
      normalizeText(rule.effect) === normalizeText(existingRule.effect)) {
      console.log("📎 Normalized match found:", existingRule);
      return {
        isDuplicate: true,
        matchedRule: existingRule,
        reason: "Normalized text match on condition and effect",
        similarityScore: 0.95
      };
    }
  }

  const topPotentialDuplicates = existingRules
    .filter(existingRule => existingRule.category === rule.category)
    .slice(0, 5);

  if (topPotentialDuplicates.length === 0) {
    console.log("✅ No category-based potential duplicates found.");
    return { isDuplicate: false };
  }

  try {
    const existingRulesString = topPotentialDuplicates
      .map(r => `Rule ID: ${r.ruleId || r._id}\nCategory: ${r.category}\nCondition: ${r.condition}\nEffect: ${r.effect}`)
      .join('\n\n');

    const duplicatePrompt = DUPLICATE_DETECTION_PROMPT
      .replace('{new_category}', rule.category)
      .replace('{new_condition}', rule.condition)
      .replace('{new_effect}', rule.effect)
      .replace('{existing_rules}', existingRulesString);

    console.log("🧠 Sending LLM duplicate check prompt...");
    const duplicateResult = await callGeminiApi(duplicatePrompt, {
      temperature: 0.1,
      maxOutputTokens: 1000
    });

    console.log("🤖 LLM duplicate check result:", duplicateResult);

    if (duplicateResult && duplicateResult.is_duplicate) {
      const matchedRule = topPotentialDuplicates.find(r =>
        (r.ruleId && r.ruleId === duplicateResult.duplicate_rule_id) ||
        (r._id && r._id.toString() === duplicateResult.duplicate_rule_id)
      );

      console.log("❗ LLM found duplicate:", matchedRule);
      return {
        isDuplicate: true,
        matchedRule: matchedRule || null,
        reason: duplicateResult.reasoning,
        similarityScore: duplicateResult.similarity_score
      };
    }

    return { isDuplicate: false };
  } catch (error) {
    console.error("⚠️ Error during LLM duplicate detection:", error.message);
    return { isDuplicate: false, detectionError: error.message };
  }
}

module.exports = {
  callLLMApi,
  initGeminiApi,
  findExactDuplicateRule,
  checkBlacklistedRule,
  getGeminiApi: () => callGeminiApi,
  getGeminiApiForAgent: () => callGeminiApiForAgent,
  getGeminiApiStream: () => callGeminiApiStream,
  getGeminiApiCustom: () => callGeminiApiCustom
};

