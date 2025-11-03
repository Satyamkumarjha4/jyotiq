
// Hardcoded plan for all users in this backend
const HARDCODED_PLAN = 'B'; // Change to 'B' or 'C' as needed
const aiAgentService = require('./aiAgentService'); // Plan A (existing)
const planBService = require('./planBService'); // Plan B
const planCService = require('./planCService'); // Plan C

/**
 * Plan Router Service
 * Detects business plan and routes requests to appropriate service
 * Handles plan validation and feature access control
 */
class PlanRouterService {
  constructor() {
    this.planServices = {
      'A': aiAgentService,
      'B': planBService, 
      'C': planCService
    };

    this.planFeatures = {
      'A': {
        name: 'Basic Astrology',
        customRules: false,
        ruleGeneration: false,
        description: 'Full rules analysis with AI Agents'
      },
      'B': {
        name: 'Managed Predictions',
        customRules: false,
        ruleGeneration: true,
        description: 'Auto-generate missing effects with Astroraag'
      },
      'C': {
        name: 'Hybrid Custom Rules',
        customRules: true,
        ruleGeneration: true,
        description: 'Custom rules + native rules with Astroraag'
      }
    };
  }

  /**
   * Route user message to appropriate plan service
   */
  async routeUserMessage(params) {
    // Use hardcoded plan for all users
    const plan = HARDCODED_PLAN;
    const service = this.planServices[plan];
    const enhancedParams = {
      ...params,
      businessPlan: plan,
      planFeatures: this.planFeatures[plan]
    };

    try {
      // Use streaming method for plans B and C, regular method for plan A
      let result;
      if (plan === 'A') {
        result = await service.processUserMessage(enhancedParams);
      } else {
        // For plans B and C, collect the streamed response
        const chunks = [];
        let finalResult = null;
        
        for await (const chunk of service.processUserMessageStream(enhancedParams)) {
          if (chunk.type === 'chunk') {
            chunks.push(chunk.content);
          } else if (chunk.type === 'final') {
            finalResult = chunk;
          }
        }
        
        result = {
          ...finalResult,
          response: chunks.join('')
        };
      }
      
      return {
        ...result,
        planInfo: {
          plan,
          planName: this.planFeatures[plan].name,
          features: this.planFeatures[plan]
        }
      };
    } catch (error) {
      console.error('[PLAN_ROUTER] ❌ Error routing user message:', error);
      // Fallback to Plan A if routing fails
      const fallbackResult = await aiAgentService.processUserMessage(params);
      return {
        ...fallbackResult,
        planInfo: {
          plan: 'A',
          planName: 'Basic Astrology (Fallback)',
          features: this.planFeatures['A'],
          isFallback: true
        }
      };
    }
  }

  /**
   * Route streaming user message to appropriate plan service
   */
  async* routeUserMessageStream(params) {
    // Use hardcoded plan for all users
    const plan = HARDCODED_PLAN;
    const service = this.planServices[plan];
    const enhancedParams = {
      ...params,
      businessPlan: plan,
      planFeatures: this.planFeatures[plan]
    };

    try {
      if (service.processUserMessageStream) {
        yield {
          type: 'plan_info',
          plan,
          planName: this.planFeatures[plan].name,
          features: this.planFeatures[plan]
        };
        for await (const chunk of service.processUserMessageStream(enhancedParams)) {
          yield chunk;
        }
      } else {
        yield {
          type: 'plan_info',
          plan,
          planName: this.planFeatures[plan].name,
          features: this.planFeatures[plan]
        };
        const result = await service.processUserMessage(enhancedParams);
        if (result.response) {
          const words = result.response.split(' ');
          for (let i = 0; i < words.length; i += 3) {
            yield {
              type: 'chunk',
              content: words.slice(i, i + 3).join(' ') + ' '
            };
            await new Promise(resolve => setTimeout(resolve, 50));
          }
        }
        yield {
          type: 'metadata',
          sessionId: result.sessionId,
          frameworkUsed: result.frameworkUsed,
          confidence: result.confidence,
          planInfo: {
            plan,
            planName: this.planFeatures[plan].name
          }
        };
      }
    } catch (error) {
      console.error('[PLAN_ROUTER] ❌ Error in streaming route:', error);
      yield {
        type: 'plan_info',
        plan: 'A',
        planName: 'Basic Astrology (Fallback)',
        isFallback: true
      };
      for await (const chunk of aiAgentService.processUserMessageStream(params)) {
        yield chunk;
      }
    }
  }

  /**
   * Detect business plan for a user
   */
  // detectBusinessPlan is no longer needed, replaced by hardcoded plan
  async detectBusinessPlan(userId) {
    // Always return hardcoded plan
    return { plan: HARDCODED_PLAN, businessId: null, subscriptionId: null };
  }

  /**
   * Extract plan from subscription data
   */
  extractPlanFromSubscription(subscription) {
    // Check subscription plan field directly
    if (subscription.plan && ['A', 'B', 'C'].includes(subscription.plan.toUpperCase())) {
      return subscription.plan.toUpperCase();
    }

    // Check plan name or type
    if (subscription.planName) {
      const planName = subscription.planName.toLowerCase();
      if (planName.includes('basic') || planName.includes('plan a')) return 'A';
      if (planName.includes('managed') || planName.includes('plan b')) return 'B';
      if (planName.includes('hybrid') || planName.includes('custom') || planName.includes('plan c')) return 'C';
    }

    // Check subscription type
    if (subscription.type) {
      const type = subscription.type.toLowerCase();
      if (type.includes('basic')) return 'A';
      if (type.includes('managed')) return 'B';
      if (type.includes('hybrid') || type.includes('premium')) return 'C';
    }

    // Check pricing or features to infer plan
    if (subscription.features) {
      const features = Array.isArray(subscription.features) ? subscription.features : [];
      const featureStr = features.join(' ').toLowerCase();
      
      if (featureStr.includes('custom') || featureStr.includes('hybrid')) return 'C';
      if (featureStr.includes('managed') || featureStr.includes('auto')) return 'B';
    }

    // Default to Plan A if unable to determine
    console.log(`[PLAN_ROUTER] ⚠️ Unable to determine plan from subscription, defaulting to Plan A`);
    return 'A';
  }

  /**
   * Validate plan access for specific features
   */
  validatePlanAccess(plan, feature) {
    const planFeatures = this.planFeatures[plan];
    if (!planFeatures) {
      return { allowed: false, reason: 'Invalid plan' };
    }

    switch (feature) {
      case 'customRules':
        return {
          allowed: planFeatures.customRules,
          reason: planFeatures.customRules ? null : 'Custom rules require Plan C'
        };
      
      case 'ruleGeneration':
        return {
          allowed: planFeatures.ruleGeneration,
          reason: planFeatures.ruleGeneration ? null : 'Rule generation requires Plan B or C'
        };
      
      case 'chatgpt':
        return {
          allowed: ['B', 'C'].includes(plan),
          reason: ['B', 'C'].includes(plan) ? null : 'ChatGPT requires Plan B or C'
        };
      
      default:
        return { allowed: true, reason: null };
    }
  }

  /**
   * Get plan information for a user
   */
  async getPlanInfo(userId) {
    // Always return hardcoded plan info
    const plan = HARDCODED_PLAN;
    const features = this.planFeatures[plan];
    return {
      currentPlan: plan,
      planName: features.name,
      features: features,
      businessId: null,
      subscriptionId: null,
      availablePlans: this.planFeatures
    };
  }

  /**
   * Check if service is available for plan
   */
  isPlanServiceAvailable(plan) {
    const service = this.planServices[plan];
    
    if (plan === 'A') {
      return true; // Plan A always available
    }
    
    if (plan === 'B' || plan === 'C') {
      // Check if OpenAI is available
      const { isAvailable } = require('./openaiService');
      return isAvailable();
    }
    
    return false;
  }

  /**
   * Get service health status for all plans
   */
  getServiceHealthStatus() {
    const health = {};
    
    for (const [plan, features] of Object.entries(this.planFeatures)) {
      health[plan] = {
        planName: features.name,
        available: this.isPlanServiceAvailable(plan),
        service: this.planServices[plan] ? 'loaded' : 'missing'
      };
    }
    
    return health;
  }
}

module.exports = new PlanRouterService();
