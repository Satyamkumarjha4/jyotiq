// services/tokenService.js - Frontend Token Management Service
import { API_BASE_URL } from '../config';
import { authService } from './authService';

class TokenService {
  constructor() {
    this.baseURL = API_BASE_URL;
    this.tokenListeners = new Set();
  }

  // Subscribe to token updates
  subscribe(callback) {
    this.tokenListeners.add(callback);
    return () => this.tokenListeners.delete(callback);
  }

  // Notify all subscribers of token changes
  notifyTokenUpdate(tokenData) {
    console.log('TokenService: Notifying', this.tokenListeners.size, 'subscribers with token data:', tokenData);
    this.tokenListeners.forEach(callback => {
      try {
        callback(tokenData);
      } catch (error) {
        console.error('Error in token update callback:', error);
      }
    });
  }

  // Get authentication headers
  getAuthHeaders() {
    const token = localStorage.getItem('local_token');
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  }

  // Fetch current token balance from backend
  async fetchTokenBalance() {
    try {
      const response = await fetch(`${this.baseURL}/api/chat/tokens/balance`, {
        method: 'GET',
        headers: this.getAuthHeaders()
      });

      // Check for 401 unauthorized
      if (response.status === 401) {
        authService.handleTokenExpiration();
        throw new Error('Session expired. Please login again.');
      }

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.success) {
        const tokenData = {
          balance: data.balance.totalAvailable,
          freeTokensRemaining: data.balance.freeTokensRemaining,
          paidTokensRemaining: data.balance.paidTokensRemaining,
          hasTokens: data.balance.hasTokens,
          lastUpdated: new Date().toISOString()
        };

        console.log('TokenService: Fetched token balance:', tokenData);
        
        // Store in localStorage for quick access
        localStorage.setItem('user_tokens', JSON.stringify(tokenData));
        
        // Notify subscribers
        this.notifyTokenUpdate(tokenData);
        
        return tokenData;
      } else {
        throw new Error(data.error || 'Failed to fetch token balance');
      }
    } catch (error) {
      console.error('Error fetching token balance:', error);
      
      // Fallback to localStorage
      const stored = localStorage.getItem('user_tokens');
      if (stored) {
        const cachedData = JSON.parse(stored);
        console.log('TokenService: Using cached token balance:', cachedData);
        return cachedData;
      }
      
      throw error;
    }
  }

  // Get token balance from localStorage (quick access)
  getCachedTokenBalance() {
    const stored = localStorage.getItem('user_tokens');
    if (stored) {
      return JSON.parse(stored);
    }
    return {
      balance: 0,
      freeTokensRemaining: 0,
      paidTokensRemaining: 0,
      hasTokens: false,
      lastUpdated: null
    };
  }

  // Update token balance after usage
  updateTokenBalance(tokenInfo) {
    if (tokenInfo) {
      const updatedTokens = {
        balance: (tokenInfo.remainingFreeTokens || 0) + (tokenInfo.remainingTokens || 0),
        freeTokensRemaining: tokenInfo.remainingFreeTokens || 0,
        paidTokensRemaining: tokenInfo.remainingTokens || 0,
        hasTokens: ((tokenInfo.remainingFreeTokens || 0) + (tokenInfo.remainingTokens || 0)) > 0,
        lastUpdated: new Date().toISOString(),
        tokensUsed: tokenInfo.tokensUsed || 0,
        tokenType: tokenInfo.tokenType || 'unknown'
      };

      console.log('TokenService: Updating token balance:', updatedTokens);
      localStorage.setItem('user_tokens', JSON.stringify(updatedTokens));
      
      // Notify all subscribers with the updated token data
      this.notifyTokenUpdate(updatedTokens);
      
      return updatedTokens;
    }
  }

  // Fetch token transaction history
  async fetchTokenHistory(options = {}) {
    try {
      const params = new URLSearchParams({
        page: options.page || 1,
        limit: options.limit || 20,
        ...(options.type && { type: options.type }),
        ...(options.startDate && { startDate: options.startDate }),
        ...(options.endDate && { endDate: options.endDate })
      });

      const response = await fetch(`${this.baseURL}/api/chat/tokens/history?${params}`, {
        method: 'GET',
        headers: this.getAuthHeaders()
      });

      // Check for 401 unauthorized
      if (response.status === 401) {
        authService.handleTokenExpiration();
        throw new Error('Session expired. Please login again.');
      }

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data.success ? data : { transactions: [], pagination: {} };
    } catch (error) {
      console.error('Error fetching token history:', error);
      return { transactions: [], pagination: {} };
    }
  }

  // Fetch available token packages
  async fetchTokenPackages() {
    try {
      const response = await fetch(`${this.baseURL}/api/chat/tokens/packages`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      });

      // Check for 401 unauthorized
      if (response.status === 401) {
        authService.handleTokenExpiration();
        throw new Error('Session expired. Please login again.');
      }

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data.success ? data.packages : [];
    } catch (error) {
      console.error('Error fetching token packages:', error);
      return [];
    }
  }

  // Create Razorpay order for token purchase
  async createTokenOrder(packageId) {
    try {
      const response = await fetch(`${this.baseURL}/api/chat/tokens/create-order`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify({ packageId })
      });

      // Check for 401 unauthorized
      if (response.status === 401) {
        authService.handleTokenExpiration();
        throw new Error('Session expired. Please login again.');
      }

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data.success ? data : null;
    } catch (error) {
      console.error('Error creating token order:', error);
      throw error;
    }
  }

  // Process token purchase
  async purchaseTokens(purchaseData) {
    try {
      const response = await fetch(`${this.baseURL}/api/chat/tokens/purchase`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(purchaseData)
      });

      // Check for 401 unauthorized
      if (response.status === 401) {
        authService.handleTokenExpiration();
        throw new Error('Session expired. Please login again.');
      }

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.success) {
        // Refresh token balance after purchase
        await this.fetchTokenBalance();
      }
      
      return data;
    } catch (error) {
      console.error('Error purchasing tokens:', error);
      throw error;
    }
  }

  // Check if user has sufficient tokens
  hasInsufficientTokens(requiredTokens = 1) {
    const tokens = this.getCachedTokenBalance();
    return tokens.balance < requiredTokens;
  }

  // Format token display
  formatTokens(tokens) {
    if (typeof tokens !== 'number') return '0';
    return tokens.toLocaleString();
  }

  // Get token status for UI display
  getTokenStatus() {
    const tokens = this.getCachedTokenBalance();
    
    if (tokens.balance === 0) {
      return {
        status: 'no-tokens',
        message: 'No tokens remaining',
        color: 'error',
        action: 'purchase'
      };
    } else if (tokens.balance <= 5) {
      return {
        status: 'low-tokens',
        message: `Only ${tokens.balance} tokens left`,
        color: 'warning',
        action: 'purchase'
      };
    } else {
      return {
        status: 'sufficient',
        message: `${tokens.balance} tokens available`,
        color: 'success',
        action: null
      };
    }
  }

  // Initialize token service
  async initialize() {
    try {
      await this.fetchTokenBalance();
    } catch (error) {
      console.warn('Failed to initialize token service:', error);
    }
  }

  // Clear token data (on logout)
  clearTokenData() {
    localStorage.removeItem('user_tokens');
    this.notifyTokenUpdate({
      balance: 0,
      freeTokensRemaining: 0,
      paidTokensRemaining: 0,
      hasTokens: false,
      lastUpdated: null
    });
  }
}

// Create singleton instance
export const tokenService = new TokenService();

// Utility functions for React components
export const useTokenService = () => {
  return tokenService;
};

export default tokenService;
