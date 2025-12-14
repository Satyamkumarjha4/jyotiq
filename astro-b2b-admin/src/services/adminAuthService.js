// Enhanced AdminAuthService for AstroRaag API integration
import { API_BASE_URL } from '../config';

class AdminAuthService {
  constructor() {
    this.baseURL = 'https://app.astroraag.com/api/';
    this.currentUser = null;
    this.tokenExpiryTimer = null;
    this.onTokenExpired = null;
    this.setupAxiosInterceptors();
  }

  // Setup axios interceptors to handle 401 errors globally
  setupAxiosInterceptors() {
    if (typeof window !== 'undefined' && window.fetch) {
      const originalFetch = window.fetch;
      window.fetch = async (...args) => {
        const [url, config] = args;
        const token = this.getToken();
        
        if (token && config && !config.headers?.Authorization) {
          config.headers = {
            ...config.headers,
            'Authorization': `Bearer ${token}`,
          };
        }
        
        const response = await originalFetch(url, config);
        
        if (response.status === 401 && this.currentUser) {
          // console.log('Token expired, logging out admin user');
          this.handleTokenExpiration();
        }
        
        return response;
      };
    }
  }

  setTokenExpirationCallback(callback) {
    this.onTokenExpired = callback;
  }

  handleTokenExpiration() {
    // console.log('Handling admin token expiration...');
    this.clearTokenExpiryTimer();
    this.currentUser = null;
    localStorage.removeItem('admin_user');
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_refresh_token');
    
    if (this.onTokenExpired) {
      this.onTokenExpired();
    }
  }

  setTokenExpiryTimer(expiryTimeMs = 3600000) {
    this.clearTokenExpiryTimer();
    
    this.tokenExpiryTimer = setTimeout(() => {
      // console.log('Admin token expired after expiry time');
      this.handleTokenExpiration();
    }, expiryTimeMs);
  }

  clearTokenExpiryTimer() {
    if (this.tokenExpiryTimer) {
      clearTimeout(this.tokenExpiryTimer);
      this.tokenExpiryTimer = null;
    }
  }
  
  async login(credentials) {
    try {
      // 1. Login to AstroRaag service
      const astroPayload = {
        email: credentials.email,
        country_code: credentials.country_code || '+91',
        password: credentials.password
      };
      const astroResponse = await fetch(`${this.baseURL}user-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(astroPayload)
      });
      const astroData = await astroResponse.json();
      if (!astroResponse.ok || astroData.status !== 0 || !astroData.data || !Array.isArray(astroData.data) || astroData.data.length === 0) {
        throw new Error(astroData.message || 'AstroRaag login failed');
      }
      let userData = astroData.data[0];
      // Only allow specific user as admin
      // if (userData.user_email !== 'amansharma12607@gmail.com') {
      //   throw new Error('Access denied. Admin access restricted.');
      // }
      // Store astro tokens and user data
      localStorage.setItem('astro_token', userData.accessToken);
      localStorage.setItem('astro_refresh_token', userData.refreshToken);
      localStorage.setItem('astro_user', JSON.stringify(userData));

      // 2. Sync with local backend
      // Try login to local backend first
      let localLoginSuccess = false;
      let localUser = null;
      let localToken = null;
      try {
        const localLoginResponse = await fetch(`${API_BASE_URL}/api/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: userData.user_email,
            mobile: userData.user_mobile,
            password: credentials.password
          })
        });
        if (localLoginResponse.ok) {
          const localData = await localLoginResponse.json();
          localUser = localData.user;
          localToken = localData.token;
          localStorage.setItem('local_token', localToken);
          localStorage.setItem('local_user', JSON.stringify(localUser));
          localLoginSuccess = true;
        }
      } catch (err) {
        // Ignore, will try registration below
      }
      // If local login fails, register user
      if (!localLoginSuccess) {
        try {
          const registerResponse = await fetch(`${API_BASE_URL}/api/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              name: userData.userName,
              email: userData.user_email,
              password: credentials.password
            })
          });
          if (registerResponse.ok) {
            const regData = await registerResponse.json();
            localUser = regData.user;
            localToken = regData.token;
            localStorage.setItem('local_token', localToken);
            localStorage.setItem('local_user', JSON.stringify(localUser));
          }
        } catch (err) {
          // Ignore registration errors
        }
      }

      // Compose admin user object
      const adminUser = {
        ...userData,
        ...(localUser || {}),
        role: 'admin',
        permissions: ['read', 'write', 'delete', 'admin']
      };
      this.currentUser = adminUser;
      // Store tokens and user data
      localStorage.setItem('admin_user', JSON.stringify(adminUser));
      localStorage.setItem('admin_token', userData.accessToken);
      localStorage.setItem('admin_refresh_token', userData.refreshToken);
      // Set token expiry timer
      const expiryMs = userData.expiresIn ? parseFloat(userData.expiresIn) * 1000 : 3600000;
      this.setTokenExpiryTimer(expiryMs);
      return adminUser;
    } catch (error) {
      throw new Error(error.message || 'Network error during admin login');
    }
  }

  async register(userData) {
    try {
      const registerPayload = {
        first_name: userData.first_name,
        last_name: userData.last_name,
        email: userData.email,
        gender: userData.gender,
        mobile_no: userData.mobile_no,
        password: userData.password,
        country_code: userData.country_code,
        date_of_birth: userData.date_of_birth,
        latitude: userData.latitude,
        longitude: userData.longitude,
        device: userData.device,
        product_id: userData.product_id,
        otpType: userData.otpType,
        user_type: userData.user_type
      };

      const response = await fetch(`${this.baseURL}user-register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(registerPayload)
      });

      const data = await response.json();
      
      if (!response.ok || data.status !== 0) {
        throw new Error(data.message || 'Registration failed');
      }

      return data;
    } catch (error) {
      throw new Error(error.message || 'Network error during registration');
    }
  }

  async verifyOTP(otpData) {
    try {
      const otpPayload = {
        Username: otpData.Username,
        Step: otpData.Step,
        Otp: otpData.Otp,
        user_type: otpData.user_type
      };

      const response = await fetch(`${this.baseURL}verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(otpPayload)
      });

      const data = await response.json();
      
      if (!response.ok || data.status !== 0) {
        throw new Error(data.message || 'OTP verification failed');
      }

      return data;
    } catch (error) {
      throw new Error(error.message || 'Network error during OTP verification');
    }
  }

  async forgotPassword(forgotData) {
    try {
      const forgotPayload = {
        username: forgotData.username,
        password: forgotData.password || "NA",
        step: forgotData.step,
        otp: forgotData.otp || "NA"
      };

      const response = await fetch(`${this.baseURL}forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(forgotPayload)
      });

      const data = await response.json();
      
      if (!response.ok || data.status !== 0) {
        throw new Error(data.message || 'Forgot password request failed');
      }

      return data;
    } catch (error) {
      throw new Error(error.message || 'Network error during forgot password');
    }
  }

  async refreshToken() {
    try {
      const refreshToken = localStorage.getItem('admin_refresh_token');
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }

      // AstroRaag API might have different refresh endpoint - adjust as needed
      const response = await fetch(`${this.baseURL}refresh-token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${refreshToken}`,
        },
        body: JSON.stringify({ refreshToken }),
      });

      const data = await response.json();
      
      if (response.ok && data.status === 0) {
        if (data.data?.accessToken) {
          localStorage.setItem('admin_token', data.data.accessToken);
        }
        this.setTokenExpiryTimer();
        return data;
      } else {
        throw new Error(data.message || 'Token refresh failed');
      }
    } catch (error) {
      this.handleTokenExpiration();
      throw error;
    }
  }

  async logout() {
    try {
      // Clear timers and local data
      this.clearTokenExpiryTimer();
      this.currentUser = null;
      localStorage.removeItem('admin_user');
      localStorage.removeItem('admin_token');
      localStorage.removeItem('admin_refresh_token');
    } catch (error) {
      console.warn('Logout cleanup failed:', error);
    }
  }

  getCurrentUser() {
    if (this.currentUser) return this.currentUser;
    
    const savedUser = localStorage.getItem('admin_user');
    if (savedUser) {
      try {
        this.currentUser = JSON.parse(savedUser);
        
        const token = this.getToken();
        if (token) {
          this.setTokenExpiryTimer();
        }
        
        return this.currentUser;
      } catch (error) {
        console.error('Error parsing saved admin user:', error);
        localStorage.removeItem('admin_user');
      }
    }
    return null;
  }

  getToken() {
    return localStorage.getItem('admin_token');
  }

  getAiToken() {
    return localStorage.getItem('local_token');
  }

  isAuthenticated() {
    return !!this.getToken() && !!this.getCurrentUser();
  }

  hasRole(requiredRoles = []) {
    const user = this.getCurrentUser();
    if (!user || !user.role) return false;
    
    if (requiredRoles.length === 0) return true;
    return requiredRoles.includes(user.role);
  }

  async makeAuthenticatedRequest(url, options = {}) {
    const token = this.getAiToken();
    if (!token) {
      throw new Error('No authentication token available');
    }

    const config = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        ...options.headers,
      },
    };

    try {
      const response = await fetch(url, config);
      
      if (response.status === 401) {
        try {
          await this.refreshToken();
          config.headers.Authorization = `Bearer ${this.getToken()}`;
          return await fetch(url, config);
        } catch (refreshError) {
          this.handleTokenExpiration();
          throw new Error('Session expired. Please login again.');
        }
      }
      
      return response;
    } catch (error) {
      if (error.message.includes('Session expired')) {
        throw error;
      }
      throw new Error(error.message || 'Network error');
    }
  }
}

export const adminAuthService = new AdminAuthService();