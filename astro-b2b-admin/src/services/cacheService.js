import { authService } from "./authService";

class CacheService {
  constructor() {
    this.cache = new Map();
    this.cacheExpiry = new Map();
    this.baseURL = 'https://app.astroraag.com';
    // this.baseURL = 'http://test.com';
  }

  // Cache management
  set(key, value, expiryMinutes = 60) {
    this.cache.set(key, value);
    this.cacheExpiry.set(key, Date.now() + (expiryMinutes * 60 * 1000));
  }

  get(key) {
    if (this.isExpired(key)) {
      this.cache.delete(key);
      this.cacheExpiry.delete(key);
      return null;
    }
    return this.cache.get(key);
  }

  isExpired(key) {
    const expiry = this.cacheExpiry.get(key);
    return expiry && Date.now() > expiry;
  }

  async initializeUserCache(userId) {
    try {
      // Cache static data that doesn't change often
      await Promise.all([
        this.getBirthChart(userId),
        this.getNavataraData(userId)
      ]);
    } catch (error) {
      console.error('Error initializing user cache:', error);
      // Don't throw error, let app continue
    }
  }

  clearUserCache() {
    this.cache.clear();
    this.cacheExpiry.clear();
  }

  // Enhanced API method with token expiration handling
  async makeApiRequest(endpoint, body, language = 'english', cacheKey = null, cacheMinutes = 60) {
    // Check cache first if cacheKey provided
    if (cacheKey) {
      const cached = this.get(cacheKey);
      if (cached) return cached;
    }

    try {
      const token = authService.getToken();
      if (!token) {
        throw new Error('No authentication token available');
      }

      const response = await fetch(`${this.baseURL}/api/${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ ...body, language }),
      });

      // Handle 401 unauthorized
      if (response.status === 401) {
        console.log('401 Unauthorized in cache service - token expired');
        authService.handleTokenExpiration();
        throw new Error('Session expired. Please login again.');
      }

      if (!response.ok) {
        throw new Error(`API request failed: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      
      // Cache the result if cacheKey provided
      if (cacheKey && cacheMinutes > 0) {
        this.set(cacheKey, data, cacheMinutes);
      }
      
      return data;
    } catch (error) {
      console.error(`Error in API request to ${endpoint}:`, error);
      
      // If session expired, don't retry
      if (error.message.includes('Session expired')) {
        throw error;
      }
      
      // For other errors, try to return cached data if available
      if (cacheKey) {
        const staleCache = this.cache.get(cacheKey); // Get even if expired
        if (staleCache) {
          console.warn(`Using stale cache for ${endpoint} due to API error`);
          return staleCache;
        }
      }
      
      throw error;
    }
  }

  // API Methods with enhanced error handling
  async getBirthChart(userId, language = 'english') {
    const cacheKey = `birth_chart_${userId}_${language}`;
    return this.makeApiRequest(
      'birth-chart',
      { id: userId },
      language,
      cacheKey,
      24 * 60 // Cache for 24 hours
    );
  }

  async getDashaData(userId, language = 'english') {
    const cacheKey = `dasha_data_${userId}_${language}`;
    return this.makeApiRequest(
      'dasha-data',
      { id: userId },
      language,
      cacheKey,
      60 // Cache for 1 hour
    );
  }

  async getTransitData(userId, latitude, longitude, language = 'english') {
    const cacheKey = `transit_data_${userId}_${latitude}_${longitude}_${language}`;
    return this.makeApiRequest(
      'transit-data',
      { id: userId, latitude, longitude },
      language,
      cacheKey,
      30 // Cache for 30 minutes
    );
  }

  async getNavataraData(userId, language = 'english') {
    const cacheKey = `navatara_data_${userId}_${language}`;
    return this.makeApiRequest(
      'navatara-data',
      { id: userId },
      language,
      cacheKey,
      24 * 60 // Cache for 24 hours
    );
  }

  async getDivisionalChart(userId, chartType, language = 'english') {
    const cacheKey = `divisional_chart_${userId}_${chartType}_${language}`;
    return this.makeApiRequest(
      `charts/${chartType}`,
      { id: userId },
      language,
      cacheKey,
      24 * 60 // Cache for 24 hours
    );
  }

  async getCurrentHoraPrediction(latitude, longitude, language = 'english') {
    const today = new Date().toDateString();
    const hour = new Date().getHours();
    const cacheKey = `current_hora_${latitude}_${longitude}_${language}_${today}_${hour}`;
    
    return this.makeApiRequest(
      'current-hora-prediction',
      { latitude, longitude },
      language,
      cacheKey,
      10 // Cache for 10 minutes
    );
  }

  async getPanchangData(latitude, longitude, language = 'english') {
    const today = new Date().toDateString();
    const cacheKey = `panchang_data_${latitude}_${longitude}_${language}_${today}`;
    
    return this.makeApiRequest(
      'panchang-data',
      { latitude, longitude },
      language,
      cacheKey,
      6 * 60 // Cache for 6 hours
    );
  }

  async getGoodBadTimes(latitude, longitude, language = 'english') {
    const today = new Date().toDateString();
    const cacheKey = `good_bad_times_${latitude}_${longitude}_${language}_${today}`;
    
    return this.makeApiRequest(
      'good-bad-times',
      { latitude, longitude },
      language,
      cacheKey,
      2 * 60 // Cache for 2 hours
    );
  }

  // Utility methods for cache management
  getCacheStats() {
    return {
      totalItems: this.cache.size,
      expiredItems: Array.from(this.cacheExpiry.keys()).filter(key => this.isExpired(key)).length,
      cacheKeys: Array.from(this.cache.keys())
    };
  }

  clearExpiredCache() {
    const expiredKeys = Array.from(this.cacheExpiry.keys()).filter(key => this.isExpired(key));
    expiredKeys.forEach(key => {
      this.cache.delete(key);
      this.cacheExpiry.delete(key);
    });
    return expiredKeys.length;
  }

  // Get cache item with metadata
  getCacheItem(key) {
    const value = this.cache.get(key);
    const expiry = this.cacheExpiry.get(key);
    const isExpired = this.isExpired(key);
    
    return {
      key,
      value,
      expiry: expiry ? new Date(expiry) : null,
      isExpired,
      exists: this.cache.has(key)
    };
  }

  // Preload critical data for better UX
  async preloadCriticalData(userId, latitude = 28.6139, longitude = 77.2090) {
    try {
      const criticalRequests = [
        this.getBirthChart(userId),
        this.getDashaData(userId),
        this.getPanchangData(latitude, longitude)
      ];

      // Load critical data in parallel, but don't fail if some requests fail
      const results = await Promise.allSettled(criticalRequests);
      
      const failed = results.filter(result => result.status === 'rejected');
      if (failed.length > 0) {
        console.warn(`${failed.length} critical data requests failed`, failed);
      }

      return {
        success: true,
        loaded: results.filter(result => result.status === 'fulfilled').length,
        failed: failed.length
      };
    } catch (error) {
      console.error('Error preloading critical data:', error);
      return { success: false, error: error.message };
    }
  }

  // Refresh stale cache items
  async refreshStaleCache(userId, latitude, longitude) {
    const staleItems = [];
    const now = Date.now();
    
    // Check which items are close to expiring (within 10 minutes)
    this.cacheExpiry.forEach((expiry, key) => {
      if (expiry - now < 10 * 60 * 1000 && expiry > now) {
        staleItems.push(key);
      }
    });

    if (staleItems.length === 0) return { refreshed: 0 };

    // Refresh stale items in background
    const refreshPromises = staleItems.map(async (key) => {
      try {
        if (key.includes('birth_chart')) {
          await this.getBirthChart(userId);
        } else if (key.includes('dasha_data')) {
          await this.getDashaData(userId);
        } else if (key.includes('transit_data')) {
          await this.getTransitData(userId, latitude, longitude);
        } else if (key.includes('panchang_data')) {
          await this.getPanchangData(latitude, longitude);
        }
        return { key, success: true };
      } catch (error) {
        return { key, success: false, error: error.message };
      }
    });

    const results = await Promise.allSettled(refreshPromises);
    const refreshed = results.filter(result => 
      result.status === 'fulfilled' && result.value.success
    ).length;

    return { refreshed, total: staleItems.length };
  }
}

export const cacheService = new CacheService();