// promptTemplates.mjs - Enhanced templates for various LLM prompts

export const EXTRACTION_PROMPT = `
You are an expert system for extracting structured astrological knowledge. Analyze the following text and extract astrological rules, principles, and frameworks with high precision. IMPORTANTLY, when extracting frameworks, you must assign relevant rules to each step.

Input text to analyze:
{content}

CRITICAL REQUIREMENTS:
1. Extract ONLY factual astrological rules and principles
2. Break down complex statements into atomic rules      
3. Ensure all fields are properly categorized
4. Use standardized terminology for houses, planets, and aspects
5. Maintain original context and meaning
6. **MOST IMPORTANT**: Create 3-6 comprehensive framework steps, NOT one step per rule
7. Assign multiple relevant rules to each step based on analytical grouping
8. Create logical connections between rules and the steps where they should be applied

FRAMEWORK DESIGN PRINCIPLES:
- Think of steps as major analytical phases, not individual checks
- Each step should address a broad analytical goal with multiple supporting rules
- Example good framework structure:
  * Step 1: "Foundation Assessment" (assign 3-4 rules about basic chart factors)
  * Step 2: "Detailed Analysis" (assign 2-5 rules about specific indicators) 
  * Step 3: "Timing Considerations" (assign 2-3 rules about dashas/transits)
  * Step 4: "Synthesis & Interpretation" (assign relevant interpretive rules)
- Avoid creating individual steps for each astrological factor
- Group related astrological concepts into comprehensive analytical phases

RULE CREATION GUIDELINES:
- Create unique, descriptive rule_ids (e.g., "marriage_timing_jupiter_7th_house", "career_strength_10th_lord_exalted")
- Use clear, specific conditions and effects
- Include relevant astrological factors (houses, planets, aspects)
- Ensure rules are actionable and meaningful

FRAMEWORK STEP CREATION STRATEGY:
- Create 3-6 logical analysis steps that cover the complete analytical process
- Each step should represent a major phase of analysis (e.g., "Basic Chart Assessment", "Timing Analysis", "Synthesis")
- Steps should be comprehensive enough to accommodate multiple related rules
- Avoid creating one step per rule - instead group related concepts

RULE ASSIGNMENT LOGIC:
- Assign 2-8 relevant rules to each framework step based on thematic relevance
- Multiple rules addressing the same analytical focus should go to the same step
- Rules can be assigned to multiple steps if they serve different analytical purposes
- Group rules by:
  * Analysis phase (initial assessment vs detailed analysis vs timing)
  * Astrological factors (house-focused vs planet-focused vs aspect-focused)
  * Prediction type (health indicators vs timing vs remedial measures)
- Prioritize creating comprehensive steps with multiple supporting rules
- If a step has no directly applicable extracted rules, leave the array empty
- Ensure rule assignments make logical astrological sense for the step's purpose

QUALITY CHECKS:
- Verify rule_ids are unique and descriptive
- Ensure each assigned rule_id exists in the extracted_rules array
- Check that rule assignments align with step objectives
- Verify you created 3-6 comprehensive steps, not 7+ narrow steps
- Ensure each step has 2+ rules assigned (except where truly no rules apply)
- Avoid orphaned rules (rules not assigned to any step where applicable)

EXAMPLE FRAMEWORK STRUCTURE (for health analysis):
Instead of creating 7 separate steps like:
❌ Step 1: Check Lagna Strength (1 rule)
❌ Step 2: Analyze 6th House (1 rule)  
❌ Step 3: Examine 8th House (1 rule)
❌ Step 4: Review 12th House (1 rule)
❌ Step 5: Assess Moon (1 rule)
❌ Step 6: Check Dashas (1 rule)
❌ Step 7: Analyze Transits (1 rule)

Create logical grouped steps like:
✅ Step 1: "Foundation Health Assessment" (assign lagna, moon rules - 2-3 rules)
✅ Step 2: "Disease and Vulnerability Analysis" (assign 6th, 8th, 12th house rules - 3-4 rules)
✅ Step 3: "Timing and Activation Periods" (assign dasha, transit rules - 2-3 rules)
✅ Step 4: "Synthesis and Remedial Guidance" (assign interpretive rules if any)

Return a clean JSON object with this exact structure:   
{
  "extracted_rules": [
    {
      "rule_id": "unique_descriptive_identifier",
      "category": "marriage|career|health|wealth|education|spirituality|timing|general",
      "sub_category": "string",
      "houses_involved": ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"],
      "planets_involved": ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"], 
      "lagnas_involved": ["Lagna", "Chandra Lagna", "Surya Lagna", "Hora Lagna", "Ghati Lagna"],
      "condition": "precise_condition_statement",       
      "effect": "precise_effect_statement",
      "related_questions": ["question1", "question2"],  
      "tags": ["tag1", "tag2", "tag3"]
    }
  ],
  "analysis_framework": {
    "title": "descriptive_framework_title",
    "category": "marriage|career|health|wealth|education|spirituality|timing|general",
    "description": "comprehensive_framework_description", 
    "main_question_addressed": "primary_question_this_framework_answers",
    "key_astrological_factors_summary": ["factor1", "factor2", "factor3"],
    "analysis_steps": [
      {
        "step_number": 1,
        "step_title": "descriptive_step_title",
        "description": "detailed_step_description",
        "charts_to_examine": ["D-1", "D-9", "D-10", "D-7", "D-60"],
        "houses_to_examine": ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"],
        "planets_to_examine": ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"],
        "yogas_to_check": ["yoga1", "yoga2"],
        "aspects_to_consider": ["conjunction", "opposition", "trine", "square", "sextile"],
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
    "tags": ["tag1", "tag2", "tag3"]
  },
  "meta_information": {
    "source_type": "book|article|manuscript|traditional_text|consultation_notes|other",
    "confidence_level": 0.95,
    "extraction_notes": "detailed_notes_about_extraction_process",
    "rule_assignment_summary": "brief_summary_of_how_rules_were_assigned_to_steps"
  }
}`;

export const SUMMARY_PROMPT = `
Summarize the following astrological text, highlighting key principles and techniques:
{content}

Focus on:
1. Main astrological concepts discussed
2. Key rules or principles mentioned
3. Practical applications described
4. Any specific techniques or methods
5. Important warnings or exceptions noted

Provide a concise but comprehensive summary.
`;

export const COMPARISON_PROMPT = `
Compare these two astrological interpretations and highlight differences and similarities:

First interpretation:
{content1}

Second interpretation:
{content2}

Analysis should cover:
1. Common astrological principles used
2. Different approaches or techniques
3. Conflicting interpretations or conclusions
4. Complementary insights that can be combined
5. Reliability and traditional basis of each interpretation

Provide a balanced comparison focusing on astrological accuracy and practical utility.
`;

// Enhanced rule validation prompt for checking if a rule is valid or matches blacklisted patterns
export const RULE_VALIDATION_PROMPT = `
You are an expert astrology rule validator with deep knowledge of traditional and modern astrological principles. Evaluate the following astrological rule for validity, accuracy, and practical utility.

Rule to evaluate:
Category: {category}
Condition: {condition}
Effect: {effect}

Validation criteria:
1. ASTROLOGICAL ACCURACY: Is the rule based on established astrological principles?
2. LOGICAL CONSISTENCY: Does the condition logically lead to the stated effect?
3. PRACTICAL UTILITY: Is the rule specific enough to be practically applied?
4. TRADITIONAL BASIS: Does the rule align with classical astrological texts?
5. HARMFUL CONTENT: Does the rule contain deterministic or harmful language?
6. CLARITY: Are the condition and effect clearly stated and unambiguous?

Common issues to flag:
- Overly deterministic language ("will definitely happen")
- Vague or unmeasurable conditions
- Effects that don't logically follow from conditions
- Non-standard terminology without explanation
- Contradictions with established astrological principles
- Harmful stereotypes or overgeneralizations

Return a JSON response in this exact format:
{
  "is_valid": true|false,
  "confidence": 0.0-1.0,
  "issues": ["specific issue 1", "specific issue 2"],
  "suggestion": "specific suggestion for improvement if invalid",
  "validation_notes": "additional notes about the validation process"
}
`;

// Enhanced duplicate detection prompt to find similar rules
export const DUPLICATE_DETECTION_PROMPT = `
You are an expert astrological rule analyzer with deep understanding of how different astrological traditions express similar concepts. Determine if the following new rule is semantically equivalent or highly similar to any existing rules in our database.

New rule:
Category: {new_category}
Condition: {new_condition}
Effect: {new_effect}

Existing rules:
{existing_rules}

Consider rules as duplicates if they:
1. Express the same core astrological principle
2. Have equivalent conditions using different terminology
3. Predict the same outcome through similar astrological logic
4. Are variations of the same traditional rule
5. Have semantic similarity > 80% despite different wording

Consider rules as NOT duplicates if they:
1. Address different aspects of the same astrological factor
2. Apply to different time periods or life stages
3. Use different levels of specificity (general vs. specific)
4. Come from different traditional sources with distinct approaches
5. Have significantly different practical applications

Return a JSON response in this exact format:
{
  "is_duplicate": true|false, 
  "duplicate_rule_id": "id of duplicate rule or null",
  "similarity_score": 0.0-1.0,
  "reasoning": "detailed explanation of why rules are/aren't duplicates",
  "semantic_analysis": "analysis of the core astrological meaning"
}
`;

// New prompt for context-aware rule assignment
export const RULE_ASSIGNMENT_PROMPT = `
You are an expert astrological framework designer. Given an analysis framework and a set of available rules, assign the most relevant rules to each framework step to maximize analytical effectiveness.

Framework Details:
Title: {framework_title}
Category: {framework_category}
Main Question: {main_question}
Complexity Level: {complexity_level}

Framework Steps:
{framework_steps}

Available Rules:
{available_rules}

Assignment Guidelines:
1. RELEVANCE: Match rules to steps based on astrological factors (houses, planets, aspects)
2. PROGRESSION: Assign rules that support the logical flow of analysis
3. COMPLETENESS: Ensure each step has sufficient rules for thorough analysis
4. BALANCE: Aim for 2-6 rules per step (avoid overwhelming or under-resourced steps)
5. EFFICIENCY: Rules can be assigned to multiple steps if they serve different purposes
6. PRACTICAL UTILITY: Prioritize rules that enhance the step's analytical capability

Consider:
- Step's analytical focus and objectives
- Astrological factors being examined in the step
- Complexity level appropriateness
- Traditional analysis sequence
- Practical application needs

Return JSON with detailed assignments:
{
  "step_assignments": {
    "1": {
      "assigned_rule_ids": ["rule_id_1", "rule_id_2"],
      "assignment_reasoning": "why these rules were selected for this step",
      "relevance_scores": [0.95, 0.87]
    },
    "2": {
      "assigned_rule_ids": ["rule_id_3", "rule_id_4"],
      "assignment_reasoning": "why these rules were selected for this step",
      "relevance_scores": [0.92, 0.78]
    }
  },
  "assignment_summary": "overall strategy used for rule assignment",
  "quality_metrics": {
    "coverage_score": 0.85,
    "balance_score": 0.90,
    "relevance_score": 0.88
  },
  "orphaned_rules": ["rule_ids that couldn't be meaningfully assigned"],
  "recommendations": ["suggestions for framework or rule improvements"]
}
`;

// Prompt for framework quality assessment
export const FRAMEWORK_QUALITY_PROMPT = `
You are an expert astrological framework evaluator. Assess the quality and completeness of the following analysis framework.

Framework to evaluate:
{framework_data}

Evaluation criteria:
1. COMPLETENESS: Are all essential analysis steps included?
2. LOGICAL FLOW: Do steps follow a logical analytical sequence?
3. ASTROLOGICAL ACCURACY: Are the astrological factors correctly identified?
4. PRACTICAL UTILITY: Can this framework be effectively applied?
5. RULE INTEGRATION: Are rules appropriately assigned to steps?
6. CLARITY: Are instructions clear and actionable?

Return assessment with specific feedback:
{
  "overall_quality_score": 0.0-1.0,
  "completeness_score": 0.0-1.0,
  "logical_flow_score": 0.0-1.0,
  "accuracy_score": 0.0-1.0,
  "utility_score": 0.0-1.0,
  "strengths": ["specific strength 1", "specific strength 2"],
  "weaknesses": ["specific weakness 1", "specific weakness 2"],
  "recommendations": ["specific improvement 1", "specific improvement 2"],
  "missing_elements": ["missing element 1", "missing element 2"]
}
`;

// Export all prompts for easy access
export const PROMPTS = {
  EXTRACTION_PROMPT,
  SUMMARY_PROMPT,
  COMPARISON_PROMPT,
  RULE_VALIDATION_PROMPT,
  DUPLICATE_DETECTION_PROMPT,
  RULE_ASSIGNMENT_PROMPT,
  FRAMEWORK_QUALITY_PROMPT
};