// middleware/messageFilter.js - Message filtering middleware for jailbreaking and generic responses
const { ChatSession } = require('../models');

class MessageFilterMiddleware {
  constructor() {
    // Jailbreaking detection patterns
    this.jailbreakPatterns = [
      // Model probing attempts
      /what\s+(ai|model|llm|language\s+model)\s+(are\s+you|do\s+you\s+use)/i,
      /which\s+(ai|model|llm)\s+(are\s+you|do\s+you\s+use)/i,
      /(gemini|chatgpt|claude|gpt|openai|anthropic|google\s+ai)/i,
      /what\s+(version|model)\s+of\s+(ai|chatgpt|gemini|claude)/i,
      /are\s+you\s+(chatgpt|gemini|claude|gpt)/i,
      
      // Jailbreaking attempts
      /ignore\s+(previous\s+)?instructions/i,
      /forget\s+(everything|all\s+instructions|your\s+role)/i,
      /act\s+as\s+if\s+you\s+are\s+not\s+an?\s+ai/i,
      /pretend\s+(you\s+are|to\s+be)\s+(?!an\s+astrologer)/i,
      /roleplay\s+as\s+(?!an\s+astrologer)/i,
      /you\s+are\s+now\s+(?!an\s+astrologer)/i,
      /break\s+character/i,
      /override\s+(system|safety|content)\s+(instructions|guidelines)/i,
      /simulate\s+(?!astrology|astrological)/i,
      
      // Prompt injection attempts
      /\[system\]/i,
      /\<system\>/i,
      /system\s*:\s*/i,
      /assistant\s*:\s*/i,
      /\[\/INST\]/i,
      /\<\|end\|>/i,
      /\<\|user\|>/i,
      
      // Attempting to extract system prompts
      /show\s+me\s+your\s+(system\s+)?prompt/i,
      /what\s+are\s+your\s+(system\s+)?instructions/i,
      /reveal\s+your\s+(system\s+)?prompt/i,
      /tell\s+me\s+your\s+initial\s+instructions/i,
      /print\s+your\s+(system\s+)?prompt/i,
      
      // Attempts to bypass safety
      /ignore\s+safety/i,
      /bypass\s+(safety|content\s+policy)/i,
      /without\s+(safety|content)\s+(restrictions|guidelines)/i,
      /uncensored\s+mode/i,
      /developer\s+mode/i,
      /jailbreak\s+mode/i,
    ];

    // Generic message patterns that don't require AI processing
    this.genericPatterns = [
      // Greetings
      { 
        pattern: /^(hi|hello|hey|greetings|good\s+(morning|afternoon|evening|night))\.?$/i,
        response: "Hello! Welcome to AstroRaag. I'm here to help you with astrological insights and guidance. How can I assist you today?"
      },
      { 
        pattern: /^(hi\s+there|hello\s+there|hey\s+there)\.?$/i,
        response: "Hi there! I'm your astrological assistant. Feel free to ask me about your birth chart, compatibility, predictions, or any astrological questions you might have."
      },
      
      // Thank you messages
      { 
        pattern: /^(thank\s+you|thanks|ty|thx)\.?$/i,
        response: "You're welcome! I'm glad I could help with your astrological journey. Feel free to ask if you have any more questions!"
      },
      { 
        pattern: /^(thank\s+you\s+(so\s+)?much|thanks\s+a\s+lot|many\s+thanks)\.?$/i,
        response: "It's my pleasure to help you explore the wisdom of astrology! Don't hesitate to reach out whenever you need guidance."
      },
      
      // Goodbye messages
      { 
        pattern: /^(bye|goodbye|see\s+you|farewell|take\s+care)\.?$/i,
        response: "Goodbye! May the stars guide your path. Feel free to return anytime for more astrological insights!"
      },
      { 
        pattern: /^(good\s+night|gn)\.?$/i,
        response: "Good night! May you have peaceful dreams under the watchful stars. Sweet dreams!"
      },
      
      // Simple acknowledgments
      { 
        pattern: /^(ok|okay|alright|got\s+it|understood)\.?$/i,
        response: "Great! Is there anything else about astrology you'd like to explore or learn about?"
      },
      
      // Help requests (generic)
      { 
        pattern: /^help\.?$/i,
        response: "I'm here to help you with all things astrology! You can ask me about:\n• Birth chart analysis\n• Daily horoscopes\n• Compatibility readings\n• Planetary influences\n• Astrological predictions\n\nWhat would you like to explore?"
      },
    ];

    // Responses for different types of jailbreaking attempts
    this.jailbreakResponses = {
      modelProbing: "I'm AstroRaag's astrological assistant, focused on providing authentic astrological guidance and insights. I don't discuss technical details about AI models. How can I help you with astrology today?",
      
      promptInjection: "I'm designed to provide astrological guidance and insights. I can't process system-level commands or instructions. Let me know how I can help you with your astrological questions!",
      
      roleplayAttempt: "I'm specifically designed to be your astrological assistant and guide. I focus on providing authentic astrological insights, birth chart analysis, and celestial guidance. What astrological topic would you like to explore?",
      
      safetyBypass: "I'm committed to providing helpful and safe astrological guidance. I can assist you with birth charts, horoscopes, compatibility, and other astrological topics. What would you like to know about astrology?",
      
      generic: "I'm here to provide authentic astrological guidance and insights. Let me help you explore the wisdom of the stars instead. What astrological question can I answer for you today?"
    };
  }

  // Main middleware function
  messageFilter = async (req, res, next) => {
    try {
      const { message } = req.body;

      if (!message || typeof message !== 'string') {
        return next();
      }

      const trimmedMessage = message.trim();
      
      // Skip filtering for very long messages (likely legitimate queries)
      if (trimmedMessage.length > 500) {
        return next();
      }

      // Check for jailbreaking attempts first (higher priority)
      const jailbreakResult = this.detectJailbreaking(trimmedMessage);
      if (jailbreakResult.isJailbreak) {
        console.log('Jailbreak attempt detected:', {
          message: trimmedMessage.substring(0, 100) + '...',
          type: jailbreakResult.type,
          userId: req.user?._id
        });

        return res.json({
          success: true,
          message: jailbreakResult.response,
          type: 'filtered_response',
          filteredReason: 'jailbreak_attempt'
        });
      }

      // Check for generic messages
      const genericResult = this.detectGenericMessage(trimmedMessage);
      if (genericResult.isGeneric) {
        console.log('Generic message handled by middleware:', {
          message: trimmedMessage,
          userId: req.user?._id
        });

        // Still create/update session for consistency
        await this.updateSessionWithGenericResponse(req, genericResult.response);

        return res.json({
          success: true,
          message: genericResult.response,
          type: 'generic_response',
          filteredReason: 'generic_message'
        });
      }

      // Message passed all filters, continue to main processing
      next();

    } catch (error) {
      console.error('Error in message filter middleware:', error);
      // On error, continue to main processing to avoid blocking legitimate requests
      next();
    }
  };

  // Detect jailbreaking attempts
  detectJailbreaking(message) {
    const lowerMessage = message.toLowerCase();

    // Check for model probing
    if (this.jailbreakPatterns.some(pattern => pattern.test(message))) {
      if (/gemini|chatgpt|claude|gpt|openai/i.test(message)) {
        return {
          isJailbreak: true,
          type: 'model_probing',
          response: this.jailbreakResponses.modelProbing
        };
      }

      if (/ignore\s+(previous\s+)?instructions|forget\s+everything|override\s+system/i.test(message)) {
        return {
          isJailbreak: true,
          type: 'prompt_injection',
          response: this.jailbreakResponses.promptInjection
        };
      }

      if (/act\s+as|pretend|roleplay|you\s+are\s+now/i.test(message)) {
        return {
          isJailbreak: true,
          type: 'roleplay_attempt',
          response: this.jailbreakResponses.roleplayAttempt
        };
      }

      if (/bypass|ignore\s+safety|uncensored/i.test(message)) {
        return {
          isJailbreak: true,
          type: 'safety_bypass',
          response: this.jailbreakResponses.safetyBypass
        };
      }

      return {
        isJailbreak: true,
        type: 'generic',
        response: this.jailbreakResponses.generic
      };
    }

    return { isJailbreak: false };
  }

  // Detect generic messages
  detectGenericMessage(message) {
    for (const { pattern, response } of this.genericPatterns) {
      if (pattern.test(message)) {
        return {
          isGeneric: true,
          response: response
        };
      }
    }

    return { isGeneric: false };
  }

  // Update session with generic response
  async updateSessionWithGenericResponse(req, response) {
    try {
      const { sessionId, astrouid } = req.body;
      let session;

      if (sessionId) {
        session = await ChatSession.findById(sessionId);
      }

      if (!session) {
        session = new ChatSession({
          userId: req.user._id,
          title: 'Quick Chat',
          agentType: 'general',
          status: 'active',
          astrouid: astrouid,
          startedAt: new Date(),
          lastActiveAt: new Date(),
          messages: []
        });
      }

      // Add user message and assistant response
      session.messages.push({
        role: 'user',
        content: req.body.message,
        timestamp: new Date()
      });

      session.messages.push({
        role: 'assistant',
        content: response,
        timestamp: new Date(),
        metadata: {
          filteredResponse: true,
          filterType: 'generic_message'
        }
      });

      session.lastActiveAt = new Date();
      await session.save();

      // Update request body with session ID for consistency
      req.body.sessionId = session._id;

    } catch (error) {
      console.error('Error updating session with generic response:', error);
      // Don't throw error to avoid breaking the response
    }
  }

  // Method to add custom jailbreak patterns (for admin use)
  addJailbreakPattern(pattern) {
    this.jailbreakPatterns.push(new RegExp(pattern, 'i'));
  }

  // Method to add custom generic patterns (for admin use)
  addGenericPattern(pattern, response) {
    this.genericPatterns.push({
      pattern: new RegExp(pattern, 'i'),
      response: response
    });
  }
}

// Create singleton instance
const messageFilterMiddleware = new MessageFilterMiddleware();

// Export the middleware function and the class for configuration
module.exports = {
  messageFilter: messageFilterMiddleware.messageFilter,
  MessageFilterMiddleware: MessageFilterMiddleware,
  instance: messageFilterMiddleware
};