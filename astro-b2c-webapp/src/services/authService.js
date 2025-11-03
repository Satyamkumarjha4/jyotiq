// B2C Authentication Service - Streamlined for AstroRaag API
import { API_BASE_URL, ASTRO_API_BASE_URL, APP_CONFIG } from '../config';

class B2CAuthService {
  constructor() {
    this.currentUser = null;
    this.tokenExpiryTimer = null;
    this.onTokenExpired = null;
    this.localBaseURL = API_BASE_URL;
  }

  // Set callback for token expiration
  setTokenExpirationCallback(callback) {
    this.onTokenExpired = callback;
  }

  // Handle token expiration
  handleTokenExpiration() {
    console.log('Session expired, please login again');
    this.clearTokenExpiryTimer();
    this.currentUser = null;
    localStorage.removeItem('astro_user');
    localStorage.removeItem('astro_token');
    localStorage.removeItem('astro_refresh_token');
    localStorage.removeItem('user_tokens');
    localStorage.removeItem('local_token');
    localStorage.removeItem('local_user');
    
    if (this.onTokenExpired) {
      this.onTokenExpired();
    }
  }

  // Set token expiry timer
  setTokenExpiryTimer(expiryTimeMs = APP_CONFIG.SESSION_TIMEOUT) {
    this.clearTokenExpiryTimer();
    
    this.tokenExpiryTimer = setTimeout(() => {
      console.log('Token expired after session timeout');
      this.handleTokenExpiration();
    }, expiryTimeMs);
  }

  // Clear token expiry timer
  clearTokenExpiryTimer() {
    if (this.tokenExpiryTimer) {
      clearTimeout(this.tokenExpiryTimer);
      this.tokenExpiryTimer = null;
    }
  }

  // Register new user - aligned with AstroRaag API
  async register(userData) {
    try {
      const payload = {
        first_name: userData.firstName,
        last_name: userData.lastName,
        email: userData.email,
        gender: userData.gender || "Other",
        mobile_no: userData.phone,
        password: userData.password,
        country_code: userData.countryCode || "+91",
        date_of_birth: userData.dateOfBirth,
        latitude: userData.latitude || 28.7041,
        longitude: userData.longitude || 77.1025,
        device: "web",
        product_id: "1",
        otpType: userData.otpType || "email",
        user_type: "user"
      };

      const response = await fetch(`${ASTRO_API_BASE_URL}/api/user-register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (data.status === 0) {
        // Store temporary registration token for OTP verification
        localStorage.setItem('registration_token', data.data.extra);
        return { 
          success: true, 
          data: data.data,
          message: data.message,
          requiresOTP: true
        };
      } else {
        throw new Error(data.message || 'Registration failed');
      }
    } catch (error) {
      throw new Error(error.message || 'Network error during registration');
    }
  }

  // Verify OTP for registration
  async verifyRegistrationOTP(otpData) {
    try {
      const payload = {
        Username: otpData.username, // mobile or email
        Step: "2",
        Otp: otpData.otp,
        user_type: "user"
      };

      const response = await fetch(`${ASTRO_API_BASE_URL}/api/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (data.status === 0) {
        // Clear temporary registration token
        localStorage.removeItem('registration_token');
        
        // Store verified user data
        localStorage.setItem('astro_user', JSON.stringify(data.data));
        this.currentUser = data.data;

        return { success: true, data: data.data, message: data.message };
      } else {
        throw new Error(data.message || 'OTP verification failed');
      }
    } catch (error) {
      throw new Error(error.message || 'Network error during OTP verification');
    }
  }

  // Login - enhanced for both backends
  async login(credentials) {
    try {
      // 1. Login to AstroRaag service
      const astroPayload = {
        email: credentials.username, // can be email or mobile
        country_code: credentials.countryCode || "+91",
        password: credentials.password
      };

      const astroResponse = await fetch(`${ASTRO_API_BASE_URL}/api/user-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(astroPayload),
      });

      const astroData = await astroResponse.json();
      if (astroData.status !== 0) {
        throw new Error(astroData.message || 'Login failed');
      }

      let userData = Array.isArray(astroData.data) ? astroData.data[0] : astroData.data;
      this.currentUser = userData;

      // Store astro tokens and user data
      localStorage.setItem('astro_token', userData.accessToken);
      localStorage.setItem('astro_refresh_token', userData.refreshToken);
      localStorage.setItem('astro_user', JSON.stringify(userData));

      // 2. Sync with local backend
      await this.syncWithLocalBackend(credentials, userData);

      // Initialize token balance for new users
      this.initializeTokens();

      // Set session timer based on token expiry
      const expiryMs = parseFloat(userData.expiresIn) * 1000 || APP_CONFIG.SESSION_TIMEOUT;
      this.setTokenExpiryTimer(expiryMs);

      return { success: true, data: userData };
    } catch (error) {
      throw new Error(error.message || 'Network error during login');
    }
  }

  // Sync user data with local backend
  async syncWithLocalBackend(credentials, astroUserData) {
    try {
      // Try login to local backend first
      const localLoginResponse = await fetch(`${this.localBaseURL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: credentials.username,
          mobile: astroUserData.user_mobile,
          password: credentials.password
        })
      });

      if (localLoginResponse.ok) {
        const localData = await localLoginResponse.json();
        localStorage.setItem('local_token', localData.token);
        localStorage.setItem('local_user', JSON.stringify(localData.user));
      } else {
        // If local login fails, register user
        await this.registerInLocalBackend(credentials, astroUserData);
      }
    } catch (error) {
      console.warn('Local backend sync failed:', error.message);
    }
  }

  // Register user in local backend
  async registerInLocalBackend(credentials, astroUserData) {
    try {
      const response = await fetch(`${this.localBaseURL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: astroUserData.userName,
          email: astroUserData.user_email,
          password: credentials.password
        })
      });

      if (response.ok) {
        const data = await response.json();
        localStorage.setItem('local_token', data.token);
        localStorage.setItem('local_user', JSON.stringify(data.user));
      }
    } catch (error) {
      console.warn('Local registration failed:', error.message);
    }
  }

  // Initialize token balance
  initializeTokens() {
    const existingTokens = localStorage.getItem('user_tokens');
    if (!existingTokens) {
      const initialTokens = {
        balance: APP_CONFIG.FREE_TRIAL_TOKENS,
        total_purchased: 0,
        total_used: 0,
        last_updated: new Date().toISOString()
      };
      localStorage.setItem('user_tokens', JSON.stringify(initialTokens));
    }
  }

  // Forgot password - Step 1: Send OTP
  async forgotPasswordSendOTP(username, countryCode = "+91") {
    try {
      const payload = {
        username: username,
        password: "NA",
        step: "1",
        otp: "NA",
        country_code: countryCode
      };

      const response = await fetch(`${ASTRO_API_BASE_URL}/api/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (data.status === 0) {
        // Store the reset token for subsequent steps
        localStorage.setItem('reset_token', data.data.extra);
        return { success: true, data: data.data, message: data.message };
      } else {
        throw new Error(data.message || 'Failed to send OTP');
      }
    } catch (error) {
      throw new Error(error.message || 'Network error during OTP sending');
    }
  }

  // Forgot password - Step 2: Verify OTP
  async forgotPasswordVerifyOTP(username, otp, countryCode = "+91") {
    try {
      const payload = {
        username: username,
        password: "NA",
        step: "2",
        otp: otp,
        country_code: countryCode
      };

      const response = await fetch(`${ASTRO_API_BASE_URL}/api/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (data.status === 0) {
        return { success: true, data: data.data, message: data.message };
      } else {
        throw new Error(data.message || 'OTP verification failed');
      }
    } catch (error) {
      throw new Error(error.message || 'Network error during OTP verification');
    }
  }

  // Forgot password - Step 3: Change Password
  async forgotPasswordChangePassword(username, newPassword, otp, countryCode = "+91") {
    try {
      const payload = {
        username: username,
        password: newPassword,
        step: "3",
        otp: otp,
        country_code: countryCode
      };

      // Reset password in AstroRaag backend
      const astroResponse = await fetch(`${ASTRO_API_BASE_URL}/api/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const astroData = await astroResponse.json();
      if (astroData.status !== 0) {
        throw new Error(astroData.message || 'Password change failed');
      }

      // Also update password in local backend
      try {
        await fetch(`${this.localBaseURL}/api/auth/update-password`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: username,
            newPassword: newPassword
          })
        });
      } catch (error) {
        console.warn('Local password update failed:', error.message);
      }

      // Clear reset token
      localStorage.removeItem('reset_token');

      return { success: true, data: astroData.data, message: astroData.message };
    } catch (error) {
      throw new Error(error.message || 'Network error during password change');
    }
  }

  // Update birth details
  async updateBirthDetails(birthData) {
    try {
      const response = await fetch(`${ASTRO_API_BASE_URL}/api/update-sso-birth-details`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.getToken()}`,
        },
        body: JSON.stringify(birthData),
      });

      if (response.status === 401) {
        this.handleTokenExpiration();
        throw new Error('Session expired. Please login again.');
      }

      if (response.ok) {
        // Update local storage
        let user = localStorage.getItem('astro_user');
        if (user) {
          user = JSON.parse(user);
          Object.assign(user, birthData);
          localStorage.setItem('astro_user', JSON.stringify(user));
          this.currentUser = user;
        }
        return { success: true };
      } else {
        const data = await response.json();
        throw new Error(data.message || 'Birth details update failed');
      }
    } catch (error) {
      throw new Error(error.message || 'Network error during birth details update');
    }
  }

  // Token management
  getUserTokens() {
    const tokens = localStorage.getItem('user_tokens');
    console.log('Current user tokens:', tokens);
    return tokens ? JSON.parse(tokens) : { balance: 0, total_purchased: 0, total_used: 0 };
  }

  updateUserTokens(tokenData) {
    localStorage.setItem('user_tokens', JSON.stringify({
      ...tokenData,
      last_updated: new Date().toISOString()
    }));
  }

  consumeToken() {
    const tokens = this.getUserTokens();
    if (tokens.balance > 0) {
      tokens.balance -= 1;
      tokens.total_used += 1;
      this.updateUserTokens(tokens);
      return true;
    }
    return false;
  }

  addTokens(amount) {
    const tokens = this.getUserTokens();
    tokens.balance += amount;
    tokens.total_purchased += amount;
    this.updateUserTokens(tokens);
  }

  // Enhanced logout
  logout() {
    this.clearTokenExpiryTimer();
    this.currentUser = null;
    
    // Clear all stored data
    localStorage.removeItem('astro_user');
    localStorage.removeItem('astro_token');
    localStorage.removeItem('astro_refresh_token');
    localStorage.removeItem('local_user');
    localStorage.removeItem('local_token');
    localStorage.removeItem('user_tokens');
    localStorage.removeItem('registration_token');
    localStorage.removeItem('reset_token');
    
    // Clear token service data
    if (typeof tokenService !== 'undefined') {
      tokenService.clearTokenData();
    }
  }

  // Get current user
  getCurrentUser() {
    if (this.currentUser) return this.currentUser;

    const savedUser = localStorage.getItem('astro_user');
    if (savedUser) {
      this.currentUser = JSON.parse(savedUser);
      
      // Set timer if we have a token
      const token = this.getToken();
      if (token) {
        this.setTokenExpiryTimer();
      }
      
      return this.currentUser;
    }
    return null;
  }

  // Get token
  getToken() {
    return localStorage.getItem('astro_token');
  }

  // Get refresh token
  getRefreshToken() {
    return localStorage.getItem('astro_refresh_token');
  }

  // Check if authenticated
  isAuthenticated() {
    return !!this.getToken() && !!this.getCurrentUser();
  }

  // Check if profile is complete
  isProfileComplete() {
    const user = this.getCurrentUser();
    if (!user) return false;
    
    return APP_CONFIG.REQUIRED_PROFILE_FIELDS.every(field => 
      user[field] && user[field].trim() !== ''
    );
  }

  // Check if AstroRaag API response indicates token expiration
  checkAstroRaagTokenStatus(responseData) {
    // Check for invalid/expired token responses from AstroRaag API
    if (responseData && 
        (responseData.status === 2 || responseData.status === 1) && 
        responseData.message && 
        (responseData.message.toLowerCase().includes('invalid token') || 
         responseData.message.toLowerCase().includes('expired') ||
         responseData.message.toLowerCase().includes('unauthorized'))) {
      console.log('AstroRaag API returned token expiration:', responseData.message);
      this.handleTokenExpiration();
      return true;
    }
    return false;
  }

  // Make authenticated request
  async makeAuthenticatedRequest(url, options = {}) {
    const token = this.getToken();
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
        this.handleTokenExpiration();
        throw new Error('Session expired. Please login again.');
      }
      
      return response;
    } catch (error) {
      if (error.message.includes('Session expired')) {
        throw error;
      }
      throw new Error(error.message || 'Network error');
    }
  }

  // Get user IDs for different purposes
  getUserIds() {
    const user = this.getCurrentUser();
    if (!user) return null;
    
    return {
      mainUserId: user.id, // for birth chart and main features
      parentAccountId: user.userId || user.profile_id, // for DOB updates
      email: user.user_email,
      mobile: user.user_phone || user.user_mobile,
      name: user.userName || user.user_name
    };
  }

  // Get tokens for both backends
  getTokens() {
    return {
      astro: localStorage.getItem('astro_token'),
      astroRefresh: localStorage.getItem('astro_refresh_token'),
      local: localStorage.getItem('local_token')
    };
  }
}

export const authService = new B2CAuthService();