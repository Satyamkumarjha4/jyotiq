// Plan Service - Handles plan detection and feature access control for frontend
import api from './api';

class PlanService {
  constructor() {
    this.currentPlan = null;
    this.planFeatures = {
      'A': {
        name: 'Basic Astrology',
        llm: 'Gemini',
        customRules: false,
        ruleGeneration: false,
        description: 'Full rules analysis with AI Agents',
        color: 'primary',
        features: [
          'Full framework analysis',
          'AI Agents processing',
          'View-only rules',
          'Basic insights'
        ]
      },
      'B': {
        name: 'Managed Predictions',
        llm: 'ChatGPT',
        customRules: false,
        ruleGeneration: true,
        description: 'Auto-generate missing effects with Astroraag',
        color: 'secondary', 
        features: [
          'Auto-generated rules',
          'AI Agents processing',
          'Framework customization',
          'Advanced insights',
          'Fake rules generation view'
        ]
      },
      'C': {
        name: 'Hybrid Custom Rules',
        llm: 'ChatGPT',
        customRules: true,
        ruleGeneration: true,
        description: 'Custom rules + native rules with ChatGPT',
        color: 'success',
        features: [
          'Custom rule creation',
          'Hybrid rule selection',
          'Full framework editing',
          'Advanced customization',
          'Premium insights',
          'Rule priority toggle'
        ]
      }
    };
  }

  // Get current plan information
  async getCurrentPlan() {
    try {
      const response = await api.get('/api/chat/plan/info');
      this.currentPlan = response.data;
      return this.currentPlan;
    } catch (error) {
      console.error('Failed to fetch plan info:', error);
      // Fallback to Plan A
      this.currentPlan = {
        currentPlan: 'A',
        planName: 'Basic Astrology',
        features: this.planFeatures['A']
      };
      return this.currentPlan;
    }
  }

  // Check if user has access to a specific feature
  hasFeatureAccess(feature) {
    if (!this.currentPlan) return false;
    
    const plan = this.currentPlan.currentPlan;
    const planFeatures = this.planFeatures[plan];
    
    switch (feature) {
      case 'customRules':
        return planFeatures.customRules;
      case 'ruleGeneration':
        return planFeatures.ruleGeneration;
      case 'frameworkEditing':
        return plan !== 'A'; // Plans B and C can edit frameworks
      case 'ruleToggle':
        return plan === 'C'; // Only Plan C has rule priority toggle
      case 'thinkingProcess':
        return true; // All plans can view thinking process
      default:
        return true;
    }
  }

  // Get plan-specific restrictions
  getPlanRestrictions() {
    if (!this.currentPlan) return [];
    
    const plan = this.currentPlan.currentPlan;
    
    switch (plan) {
      case 'A':
        return [
          'Cannot create custom rules',
          'Cannot edit framework rules',
          'Read-only access to rules',
          'Basic analysis only'
        ];
      case 'B':
        return [
          'Cannot create custom rules',
          'Auto-generated rules only',
          'Upgrade to Plan C for custom rules'
        ];
      case 'C':
        return []; // No restrictions
      default:
        return ['Unknown plan'];
    }
  }

  // Get upgrade message for current plan
  getUpgradeMessage() {
    if (!this.currentPlan) return null;
    
    const plan = this.currentPlan.currentPlan;
    
    switch (plan) {
      case 'A':
        return {
          title: 'Upgrade to Plan B or C',
          message: 'Get access to framework editing, rule generation, and advanced features.',
          targetPlan: 'B'
        };
      case 'B':
        return {
          title: 'Upgrade to Plan C',
          message: 'Create custom rules, hybrid configurations, and get full control over your analysis.',
          targetPlan: 'C'
        };
      default:
        return null;
    }
  }

  // Check if plan allows framework editing
  canEditFrameworks() {
    return this.hasFeatureAccess('frameworkEditing');
  }

  // Check if plan allows custom rules
  canCreateCustomRules() {
    return this.hasFeatureAccess('customRules');
  }

  // Get plan badge info
  getPlanBadge() {
    if (!this.currentPlan) return null;
    
    const plan = this.currentPlan.currentPlan;
    const planInfo = this.planFeatures[plan];
    
    return {
      plan,
      name: planInfo.name,
      color: planInfo.color,
      features: planInfo.features
    };
  }
}

export default new PlanService();