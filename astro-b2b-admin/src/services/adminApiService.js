// services/adminApiService.js
import { API_BASE_URL } from '../config';

class AdminApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  // Helper method to get auth headers
  getAuthHeaders() {
    const token = localStorage.getItem('local_token');
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  }

  // Helper method for API calls
  async apiCall(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: this.getAuthHeaders(),
      ...options
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        const contentType = response.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
        }
        const text = await response.text().catch(() => '');
        throw new Error(
          `Non-JSON response from API (HTTP ${response.status}). ` +
          `This usually means API_BASE_URL is pointing to the frontend instead of backend. ` +
          `Set VITE_API_BASE_URL to your backend (e.g. http://localhost:3000) or use Vite proxy. ` +
          `Preview: ${text.slice(0, 60)}`
        );
      }

      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        const text = await response.text().catch(() => '');
        throw new Error(
          `Non-JSON response from API. ` +
          `This usually means API_BASE_URL is wrong (frontend HTML instead of backend JSON). ` +
          `Preview: ${text.slice(0, 60)}`
        );
      }

      return await response.json();
    } catch (error) {
      console.error(`API call failed for ${endpoint}:`, error);
      throw error;
    }
  }

  // Dashboard Analytics
  async getDashboardStats() {
    return this.apiCall('/api/admin/dashboard');
  }

  async getAnalyticsData(range = '30d') {
    return this.apiCall(`/api/admin/analytics/dashboard?range=${range}`);
  }

  async getUsageAnalytics(days = 30) {
    return this.apiCall(`/api/admin/analytics/usage?days=${days}`);
  }

  // Get session analytics
  async getSessionAnalytics(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.apiCall(`/api/admin/analytics/sessions${queryString ? `?${queryString}` : ''}`);
  }

  // Get review analytics (alternative endpoint)
  async getReviewAnalytics(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.apiCall(`/api/admin/reviews/analytics/dashboard${queryString ? `?${queryString}` : ''}`);
  }

  // Get user analytics including session data
  async getUserAnalytics(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.apiCall(`/api/admin/reviews/users${queryString ? `?${queryString}` : ''}`);
  }

  // User Management
  async getUsers(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.apiCall(`/api/admin/users${queryString ? `?${queryString}` : ''}`);
  }

  async getUserDetails(userId) {
    return this.apiCall(`/api/admin/users/${userId}`);
  }

  async createUser(userData) {
    return this.apiCall('/api/admin/users', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
  }

  async updateUser(userId, userData) {
    return this.apiCall(`/api/admin/users/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(userData)
    });
  }

  async deleteUser(userId) {
    return this.apiCall(`/api/admin/users/${userId}`, {
      method: 'DELETE'
    });
  }

  async creditTokens(userId, data) {
    return this.apiCall(`/api/admin/users/${userId}/credit-tokens`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  async debitTokens(userId, data) {
    return this.apiCall(`/api/admin/users/${userId}/debit-tokens`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  // Agent Management
  async getAgents(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.apiCall(`/api/agents/all${queryString ? `?${queryString}` : ''}`);
  }

  async getAgentDetails(agentId) {
    return this.apiCall(`/api/agents/${agentId}`);
  }

  async createAgent(agentData) {
    return this.apiCall('/api/agents/create', {
      method: 'POST',
      body: JSON.stringify(agentData)
    });
  }

  async updateAgent(agentId, agentData) {
    return this.apiCall(`/api/agents/${agentId}`, {
      method: 'PUT',
      body: JSON.stringify(agentData)
    });
  }

  async deleteAgent(agentId) {
    return this.apiCall(`/api/agents/${agentId}`, {
      method: 'DELETE'
    });
  }

  async addFrameworksToAgent(agentId, frameworkIds) {
    return this.apiCall(`/api/agents/${agentId}/frameworks`, {
      method: 'POST',
      body: JSON.stringify({ frameworkIds })
    });
  }

  async removeFrameworksFromAgent(agentId, frameworkIds) {
    return this.apiCall(`/api/agents/${agentId}/frameworks`, {
      method: 'DELETE',
      body: JSON.stringify({ frameworkIds })
    });
  }

  // Token Management
  async getTokenPackages() {
    return this.apiCall('/api/admin/packages');
  }

  async createTokenPackage(packageData) {
    return this.apiCall('/api/admin/packages', {
      method: 'POST',
      body: JSON.stringify(packageData)
    });
  }

  async updateTokenPackage(packageId, packageData) {
    return this.apiCall(`/api/admin/packages/${packageId}`, {
      method: 'PUT',
      body: JSON.stringify(packageData)
    });
  }

  async deleteTokenPackage(packageId) {
    return this.apiCall(`/api/admin/packages/${packageId}`, {
      method: 'DELETE'
    });
  }

  async getTransactions(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.apiCall(`/api/admin/transactions${queryString ? `?${queryString}` : ''}`);
  }

  // API Keys Management
  async getApiKeys() {
    return this.apiCall('/api/admin/api-keys');
  }

  async updateApiKeyStatus(keyId, status) {
    return this.apiCall(`/api/admin/api-keys/${keyId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
  }

  async getApiKeyUsage(keyId, params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.apiCall(`/api/admin/api-keys/${keyId}/usage${queryString ? `?${queryString}` : ''}`);
  }

  // Frameworks Management (if needed)
  async getFrameworks(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.apiCall(`/api/frameworks?limit=1000${queryString ? `&${queryString}` : ''}`);
  }
  async getRules(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.apiCall(`/api/rules?limit=1000`);
  }

  async getRuleUsageAnalysis() {
    return this.apiCall('/api/rules/usage-analysis');
  }

  async createFramework(frameworkData) {
    return this.apiCall('/api/frameworks', {
      method: 'POST',
      body: JSON.stringify(frameworkData)
    });
  }

  async updateFramework(frameworkId, frameworkData) {
    return this.apiCall(`/api/frameworks/${frameworkId}`, {
      method: 'PUT',
      body: JSON.stringify(frameworkData)
    });
  }

  async deleteFramework(frameworkId) {
    return this.apiCall(`/api/frameworks/${frameworkId}`, {
      method: 'DELETE'
    });
  }

  // Agent-Framework Mapping
  async getAgentFrameworkMapping() {
    return this.apiCall('/api/agents/frameworks/mapping');
  }

  async getAssignmentAnalytics() {
    return this.apiCall('/api/agents/analytics/assignments');
  }

  async bulkAssignFrameworks(agentId, frameworkIds, action) {
    return this.apiCall('/api/agents/frameworks/bulk-assign', {
      method: 'POST',
      body: JSON.stringify({
        agentId,
        frameworkIds,
        action
      })
    });
  }

  async transferFrameworks(fromAgentId, toAgentId, frameworkIds) {
    return this.apiCall('/api/agents/frameworks/transfer', {
      method: 'POST',
      body: JSON.stringify({
        fromAgentId,
        toAgentId,
        frameworkIds
      })
    });
  }

  // Comprehensive mapping data including rules
  async getComprehensiveMapping() {
    return this.apiCall('/api/agents/frameworks/comprehensive-mapping');
  }

  // Plan Information
  async getPlanInfo(userId = null) {
    const endpoint = userId 
      ? `/api/admin/plan-info/${userId}`
      : '/api/admin/plan-info';
    return this.apiCall(endpoint);
  }

  async getCurrentUserPlanInfo() {
    return this.apiCall('/api/admin/current-plan');
  }
}

export const adminApiService = new AdminApiService();
export default adminApiService;
