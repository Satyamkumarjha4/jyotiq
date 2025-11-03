const { OpenAI } = require('openai');

/**
 * OpenAI Service for Plan B and Plan C
 * Provides ChatGPT integration for enhanced predictions and custom rule support
 */
class OpenAIService {
  constructor() {
    this.openai = null;
    this.initializeOpenAI();
  }

  /**
   * Initialize OpenAI client
   */
  initializeOpenAI() {
    try {
      if (!process.env.OPENAI_API_KEY) {
        console.warn('[OPENAI_SERVICE] No OpenAI API key found. Plan B and Plan C will not work.');
        return;
      }

      this.openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY
      });

      console.log('[OPENAI_SERVICE] ✅ OpenAI client initialized successfully');
    } catch (error) {
      console.error('[OPENAI_SERVICE] ❌ Failed to initialize OpenAI client:', error);
      throw new Error('Failed to initialize OpenAI service');
    }
  }

  /**
   * Get OpenAI client instance
   */
  getOpenAIApi() {
    if (!this.openai) {
      throw new Error('OpenAI client not initialized. Check your API key.');
    }
    return this.openai;
  }

  /**
   * Chat completion with OpenAI
   */
  async chatCompletion(messages, options = {}) {
    const defaultOptions = {
      model: "gpt-5-mini",
      
      max_completion_tokens: 3000,
      top_p: 1,
      frequency_penalty: 0,
      presence_penalty: 0
    };

    const finalOptions = { ...defaultOptions, ...options };

    try {
      console.log(`[OPENAI_SERVICE] 🤖 Making ChatGPT request with model: ${finalOptions.model}`);
      
      const response = await this.openai.chat.completions.create({
        ...finalOptions,
        messages
      });

      console.log(`[OPENAI_SERVICE] ✅ ChatGPT response received, tokens used: ${response.usage?.total_tokens || 'unknown'}`);
      
      return response.choices[0].message.content;
    } catch (error) {
      console.error('[OPENAI_SERVICE] ❌ Error in chat completion:', error);
      
      if (error.status === 429) {
        throw new Error('OpenAI rate limit exceeded. Please try again later.');
      } else if (error.status === 401) {
        throw new Error('OpenAI API key is invalid or expired.');
      } else if (error.status === 402) {
        throw new Error('OpenAI quota exceeded. Please check your billing.');
      } else {
        throw new Error(`OpenAI API error: ${error.message}`);
      }
    }
  }

  /**
   * Streaming chat completion
   */
  async* chatCompletionStream(messages, options = {}) {
    const defaultOptions = {
      model: "gpt-5-mini",
      
      max_completion_tokens: 3000,
      stream: true
    };

    const finalOptions = { ...defaultOptions, ...options };

    try {
      console.log(`[OPENAI_SERVICE] 🌊 Starting ChatGPT stream with model: ${finalOptions.model}`);
      
      const stream = await this.openai.chat.completions.create({
        ...finalOptions,
        messages
      });

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content;
        if (content) {
          yield content;
        }
      }

      console.log(`[OPENAI_SERVICE] ✅ ChatGPT stream completed`);
    } catch (error) {
      console.error('[OPENAI_SERVICE] ❌ Error in streaming chat completion:', error);
      throw error;
    }
  }

  /**
   * Generate rule effect based on condition
   */
  async generateRuleEffect(condition, category, strength = 'Medium') {
    const prompt = `As an expert Vedic astrologer, generate an appropriate effect for this astrological rule:

Category: ${category}
Condition: ${condition}
Strength: ${strength}

Generate a traditional, accurate effect that:
1. Follows classical Vedic astrology principles
2. Is specific and actionable
3. Includes timing considerations if relevant
4. Mentions potential remedies if applicable
5. Is written in professional astrological language

Effect (2-3 sentences max):`;

    try {
      const messages = [
        {
          role: "system",
          content: "You are an expert Vedic astrologer specializing in generating accurate astrological rule effects based on conditions."
        },
        {
          role: "user",
          content: prompt
        }
      ];

      const response = await this.chatCompletion(messages, {
        model: "gpt-5-mini",
        temperature: 0.6,
        max_completion_tokens: 200
      });

      console.log(`[OPENAI_SERVICE] ✅ Generated effect for rule: ${category}`);
      return response.trim();
    } catch (error) {
      console.error('[OPENAI_SERVICE] ❌ Error generating rule effect:', error);
      throw error;
    }
  }

  /**
   * Validate and enhance custom rules
   */
  async validateCustomRule(rule) {
    const prompt = `Review this custom astrological rule for accuracy and completeness:

Category: ${rule.category}
Condition: ${rule.conditionDescription}
Effect: ${rule.effectDescription || 'NOT PROVIDED'}
Strength: ${rule.probabilityOrStrength || 'Medium'}

Provide analysis:
1. Is the condition astrologically sound? (Yes/No and why)
2. Is the effect appropriate for the condition? (Yes/No and why)
3. Are there any traditional references that support this rule?
4. Suggestions for improvement (if any)
5. Overall quality rating: (Excellent/Good/Needs Work/Invalid)

Analysis:`;

    try {
      const messages = [
        {
          role: "system",
          content: "You are an expert Vedic astrologer validating custom astrological rules for accuracy and traditional compliance."
        },
        {
          role: "user",
          content: prompt
        }
      ];

      const response = await this.chatCompletion(messages, {
        model: "gpt-5-mini",
        temperature: 0.4,
        max_completion_tokens: 500
      });

      return response.trim();
    } catch (error) {
      console.error('[OPENAI_SERVICE] ❌ Error validating custom rule:', error);
      throw error;
    }
  }

  /**
   * Generate session title using OpenAI
   */
  async generateSessionTitle(message, agentType, plan = 'B') {
    const prompt = `Generate a short, descriptive title (max 6 words) for an astrology chat session based on this user question: "${message}"

The session is with a ${agentType} astrology advisor using Plan ${plan}.

Examples:
- "Marriage Timing Consultation"
- "Career Guidance Session"  
- "Health Analysis Review"
- "Children & Family Planning"

Return only the title, nothing else.`;

    try {
      const messages = [
        {
          role: "system",
          content: "You are an assistant that creates concise, professional titles for astrology consultation sessions."
        },
        {
          role: "user",
          content: prompt
        }
      ];

      const response = await this.chatCompletion(messages, {
        model: "gpt-3.5-turbo",
        temperature: 0.3,
        max_completion_tokens: 50
      });

      return response.trim().replace(/['"]/g, '') || `${agentType} Consultation (Plan ${plan})`;
    } catch (error) {
      console.error('[OPENAI_SERVICE] ❌ Error generating session title:', error);
      return `${agentType} Consultation (Plan ${plan})`;
    }
  }

  /**
   * Check if OpenAI service is available
   */
  isAvailable() {
    return !!this.openai && !!process.env.OPENAI_API_KEY;
  }

  /**
   * Get model information
   */
  getAvailableModels() {
    return {
      'gpt-5-mini': {
        description: 'Most capable model, best for complex analysis',
        maxTokens: 4096,
        cost: 'High'
      },
      'gpt-4': {
        description: 'High capability model for detailed analysis',
        maxTokens: 8192,
        cost: 'High'
      },
      'gpt-3.5-turbo': {
        description: 'Fast and efficient model for general tasks',
        maxTokens: 4096,
        cost: 'Low'
      }
    };
  }
}

// Export singleton instance and factory function
const openaiService = new OpenAIService();

module.exports = {
  openaiService,
  getOpenAIApi: () => openaiService.getOpenAIApi(),
  chatCompletion: (messages, options) => openaiService.chatCompletion(messages, options),
  chatCompletionStream: (messages, options) => openaiService.chatCompletionStream(messages, options),
  generateRuleEffect: (condition, category, strength) => openaiService.generateRuleEffect(condition, category, strength),
  validateCustomRule: (rule) => openaiService.validateCustomRule(rule),
  generateSessionTitle: (message, agentType, plan) => openaiService.generateSessionTitle(message, agentType, plan),
  isAvailable: () => openaiService.isAvailable()
};
