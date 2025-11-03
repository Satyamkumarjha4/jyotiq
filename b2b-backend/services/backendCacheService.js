const axios = require('axios');

class BackendCacheService {
  constructor() {
    this.cache = new Map();
    this.cacheExpiry = new Map();
    this.defaultTTL = 3600000; // 1 hour in milliseconds
  }

  /**
   * Generic cache management
   */
  getCacheKey(method, params) {
    return `${method}_${JSON.stringify(params)}`;
  }

  isExpired(key) {
    const expiry = this.cacheExpiry.get(key);
    return !expiry || Date.now() > expiry;
  }

  setCache(key, data, ttl = this.defaultTTL) {
    this.cache.set(key, data);
    this.cacheExpiry.set(key, Date.now() + ttl);
  }

  getCache(key) {
    if (this.isExpired(key)) {
      this.cache.delete(key);
      this.cacheExpiry.delete(key);
      return null;
    }
    return this.cache.get(key);
  }

  /**
   * Get API token from environment
   */
  getApiToken() {
    return process.env.ASTRO_API_TOKEN || '';
  }

  /**
   * Make API request with error handling
   */
  async makeApiRequest(endpoint, requestData, apiToken = null) {
    const token = apiToken || this.getApiToken();
    
    if (!token) {
      throw new Error('API token is required');
    }

    console.log(`[CACHE_SERVICE] 📡 Making API request to: ${process.env.ASTRO_API_BASE_URL}/api/${endpoint}`);
    console.log(`[CACHE_SERVICE] 📤 Request data:`, requestData);

    const response = await axios.post(`${process.env.ASTRO_API_BASE_URL}/api/${endpoint}`, requestData, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    console.log(`[CACHE_SERVICE] ✅ Response status: ${response.status} for ${endpoint}`);
    return response.data;
  }

  /**
   * Fetch good/bad times data
   */
  async getGoodBadTimes(latitude, longitude, apiToken = null) {
    const cacheKey = this.getCacheKey('good-bad-times', { latitude, longitude });
    
    let data = this.getCache(cacheKey);
    if (data) {
      console.log(`[CACHE_SERVICE] ✅ Cache hit for good-bad-times`);
      return data;
    }

    console.log(`[CACHE_SERVICE] 🔄 Cache miss for good-bad-times, fetching from API`);
    
    const requestData = {
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      language: 'english'
    };

    data = await this.makeApiRequest('good-bad-times', requestData, apiToken);
    this.setCache(cacheKey, data);
    return data;
  }

  /**
   * Fetch panchang data
   */
  async getPanchangData(latitude, longitude, apiToken = null) {
    const cacheKey = this.getCacheKey('panchang-data', { latitude, longitude });
    
    let data = this.getCache(cacheKey);
    if (data) {
      console.log(`[CACHE_SERVICE] ✅ Cache hit for panchang-data`);
      return data;
    }

    console.log(`[CACHE_SERVICE] 🔄 Cache miss for panchang-data, fetching from API`);
    
    const requestData = {
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      language: 'english'
    };

    data = await this.makeApiRequest('panchang-data', requestData, apiToken);
    this.setCache(cacheKey, data);
    return data;
  }

  /**
   * Fetch current hora prediction
   */
  async getCurrentHoraPrediction(latitude, longitude, apiToken = null) {
    const cacheKey = this.getCacheKey('current-hora-prediction', { latitude, longitude });
    
    let data = this.getCache(cacheKey);
    if (data) {
      console.log(`[CACHE_SERVICE] ✅ Cache hit for current-hora-prediction`);
      return data;
    }

    console.log(`[CACHE_SERVICE] 🔄 Cache miss for current-hora-prediction, fetching from API`);
    
    const requestData = {
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      language: 'english'
    };

    data = await this.makeApiRequest('current-hora-prediction', requestData, apiToken);
    this.setCache(cacheKey, data);
    return data;
  }

  /**
   * Fetch transit data
   */
  async getTransitData(userId, latitude, longitude, apiToken = null) {
    const cacheKey = this.getCacheKey('transit-data', { userId, latitude, longitude });
    
    let data = this.getCache(cacheKey);
    if (data) {
      console.log(`[CACHE_SERVICE] ✅ Cache hit for transit-data`);
      return data;
    }

    console.log(`[CACHE_SERVICE] 🔄 Cache miss for transit-data, fetching from API`);
    
    const requestData = {
      id: userId,
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      language: 'english'
    };

    data = await this.makeApiRequest('transit-data', requestData, apiToken);
    this.setCache(cacheKey, data);
    return data;
  }

  /**
   * Fetch dasha data
   */
  async getDashaData(userId, apiToken = null) {
    const cacheKey = this.getCacheKey('dasha-data', { userId });
    
    let data = this.getCache(cacheKey);
    if (data) {
      console.log(`[CACHE_SERVICE] ✅ Cache hit for dasha-data`);
      return data;
    }

    console.log(`[CACHE_SERVICE] 🔄 Cache miss for dasha-data, fetching from API`);
    
    const requestData = {
      id: userId,
      language: 'english'
    };

    data = await this.makeApiRequest('dasha-data', requestData, apiToken);
    this.setCache(cacheKey, data);
    return data;
  }

  /**
   * Fetch divisional chart data
   */
  async getDivisionalChart(userId, chartType, apiToken = null) {
    const cacheKey = this.getCacheKey('divisional-chart', { userId, chartType });
    
    let data = this.getCache(cacheKey);
    if (data) {
      console.log(`[CACHE_SERVICE] ✅ Cache hit for divisional-chart ${chartType}`);
      return data;
    }

    console.log(`[CACHE_SERVICE] 🔄 Cache miss for divisional-chart ${chartType}, fetching from API`);
    
    // Map chart types to API endpoints
    const chartApiMapping = {
      'd1': 'birth-chart',
      'd2': 'charts/d2',
      'd3': 'charts/d3',
      'd4': 'charts/d4',
      'd7': 'charts/d7',
      'd9': 'charts/navamsa',
      'navamsa': 'charts/navamsa',
      'd10': 'charts/d10',
      'd12': 'charts/d12',
      'd16': 'charts/d16',
      'd20': 'charts/d20',
      'd24': 'charts/d24',
      'd27': 'charts/d27',
      'd30': 'charts/d30',
      'd40': 'charts/d40',
      'd45': 'charts/d45',
      'd60': 'charts/d60'
    };

    const apiEndpoint = chartApiMapping[chartType.toLowerCase()] || `charts/${chartType}`;
    
    const requestData = {
      id: userId,
      language: 'english'
    };

    data = await this.makeApiRequest(apiEndpoint, requestData, apiToken);
    this.setCache(cacheKey, data);
    return data;
  }

  /**
   * Clear cache for a specific user (useful for testing or data refresh)
   */
  clearUserCache(userId) {
    const keysToDelete = [];
    
    for (const [key, value] of this.cache.entries()) {
      if (key.includes(userId)) {
        keysToDelete.push(key);
      }
    }
    
    keysToDelete.forEach(key => {
      this.cache.delete(key);
      this.cacheExpiry.delete(key);
    });
    
    console.log(`[CACHE_SERVICE] 🗑️ Cleared ${keysToDelete.length} cache entries for user ${userId}`);
  }

  /**
   * Clear all expired cache entries
   */
  clearExpiredCache() {
    const keysToDelete = [];
    
    for (const [key, expiry] of this.cacheExpiry.entries()) {
      if (Date.now() > expiry) {
        keysToDelete.push(key);
      }
    }
    
    keysToDelete.forEach(key => {
      this.cache.delete(key);
      this.cacheExpiry.delete(key);
    });
    
    console.log(`[CACHE_SERVICE] 🗑️ Cleared ${keysToDelete.length} expired cache entries`);
  }

  /**
   * Get cache statistics
   */
  getCacheStats() {
    return {
      totalEntries: this.cache.size,
      expiredEntries: Array.from(this.cacheExpiry.entries()).filter(([key, expiry]) => Date.now() > expiry).length,
      activeEntries: Array.from(this.cacheExpiry.entries()).filter(([key, expiry]) => Date.now() <= expiry).length
    };
  }
}

// Create singleton instance
const backendCacheService = new BackendCacheService();

// Auto-cleanup expired cache every hour
setInterval(() => {
  backendCacheService.clearExpiredCache();
}, 3600000);

module.exports = { backendCacheService };