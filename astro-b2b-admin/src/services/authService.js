// Enhanced AuthService with automatic token expiration handling and forgot password
class AuthService {
  constructor() {
    this.baseURL = 'https://app.astroraag.com';
    this.currentUser = null;
    this.tokenExpiryTimer = null;
    this.onTokenExpired = null; // Callback for when token expires
    this.setupAxiosInterceptors();
  }

  // Setup axios interceptors to handle 401 errors globally
  setupAxiosInterceptors() {
    // Add request interceptor to include token
    if (typeof window !== 'undefined' && window.axios) {
      window.axios.interceptors.request.use(
        (config) => {
          const token = this.getToken();
          if (token) {
            config.headers.Authorization = `Bearer ${token}`;
          }
          return config;
        },
        (error) => Promise.reject(error)
      );

      // Add response interceptor to handle 401 errors
      window.axios.interceptors.response.use(
        (response) => response,
        (error) => {
          if (error.response?.status === 401 && this.currentUser) {
            // console.log('Token expired, logging out user');
            this.handleTokenExpiration();
          }
          return Promise.reject(error);
        }
      );
    }
  }

  // Set callback for token expiration
  setTokenExpirationCallback(callback) {
    this.onTokenExpired = callback;
  }

  // Handle token expiration
  handleTokenExpiration() {
    console.log('Handling token expiration...');
    this.clearTokenExpiryTimer();
    this.currentUser = null;
    localStorage.removeItem('astro_user');
    localStorage.removeItem('astro_token');
    localStorage.removeItem('local_user');
    localStorage.removeItem('local_token');
    
    // Call the callback to show auth modal
    if (this.onTokenExpired) {
      this.onTokenExpired();
    }
  }

  // Set token expiry timer (1 hour = 3600000 ms)
  setTokenExpiryTimer(expiryTimeMs = 3600000) { // 1 hour default
    this.clearTokenExpiryTimer();
    
    this.tokenExpiryTimer = setTimeout(() => {
      console.log('Token expired after 1 hour');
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

  async register(userData) {
    try {
      const response = await fetch(`${this.baseURL}/api/user-register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      const data = await response.json();
      if (data.status === 0) {
        return { success: true, data: data.data };
      } else {
        throw new Error(data.message || 'Registration failed');
      }
    } catch (error) {
      throw new Error(error.message || 'Network error during registration');
    }
  }

  async verifyOTP(otpData) {
    try {
      const response = await fetch(`${this.baseURL}/api/verify-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(otpData),
      });

      const data = await response.json();
      if (data.status === 0) {
        return { success: true, data: data.data };
      } else {
        throw new Error(data.message || 'OTP verification failed');
      }
    } catch (error) {
      throw new Error(error.message || 'Network error during OTP verification');
    }
  }

  async login(credentials) {
    try {
      const response = await fetch(`${this.baseURL}/api/user-login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });

      const data = await response.json();
      if (data.status === 0) {
        // Handle both array and object for data.data
        let userData;
        if (Array.isArray(data.data)) {
          userData = data.data[0];
        } else {
          userData = data.data;
        }

        this.currentUser = userData;
        // Set tokens from response
        if (userData.accessToken) {
          localStorage.setItem('astro_token', userData.accessToken);
        }
        if (userData.refreshToken) {
          localStorage.setItem('astro_refresh_token', userData.refreshToken);
        }
        localStorage.setItem('astro_user', JSON.stringify(userData));

        // Set timer for token expiration (1 hour or from expiresIn)
        let expiryMs = 3600000;
        if (userData.expiresIn) {
          const expiresInNum = typeof userData.expiresIn === 'string'
            ? parseFloat(userData.expiresIn)
            : userData.expiresIn;
          if (!isNaN(expiresInNum)) {
            expiryMs = expiresInNum * 1000;
          }
        }
        this.setTokenExpiryTimer(expiryMs);

        return { success: true, data: userData };
      } else {
        throw new Error(data.message || 'Login failed');
      }
    } catch (error) {
      throw new Error(error.message || 'Network error during login');
    }
  }

  async loginAndSyncLocal(credentials) {
    try {
      // 1. Login to remote (astro) backend
      const remoteLogin = await this.login(credentials);
      if (!remoteLogin.success) throw new Error('Remote login failed');

      // 2. Try local login
      let localLogin;
      try {
        const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(credentials),
        });
        if (res.ok) {
          localLogin = await res.json();
          localStorage.setItem('local_user', JSON.stringify(localLogin.user));
          localStorage.setItem('local_token', localLogin.token);
          return { ...remoteLogin, local: localLogin };
        }
      } catch (e) {
        console.log('Local login failed, attempting registration...');
      }

      // 3. If local login fails, register locally
      try {
        const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: remoteLogin.data?.userName || credentials.name || 'User',
            email: credentials.email,
            password: credentials.password,
          }),
        });
        
        if (res.ok) {
          const localRegister = await res.json();
          localStorage.setItem('local_user', JSON.stringify(localRegister.user));
          localStorage.setItem('local_token', localRegister.token);
          return { ...remoteLogin, local: localRegister };
        } else {
          const err = await res.json();
          console.warn('Local registration failed:', err.error);
          // Continue with just remote login
          return remoteLogin;
        }
      } catch (e) {
        console.warn('Local registration error:', e.message);
        // Continue with just remote login
        return remoteLogin;
      }
    } catch (error) {
      throw new Error(error.message || 'Login failed');
    }
  }

  // Forgot Password - Step 1: Send OTP
  async forgotPasswordSendOTP(username) {
    try {
      const response = await fetch(`${this.baseURL}/api/forgot-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: username,
          password: "NA",
          step: "1",
          otp: "NA"
        }),
      });

      const data = await response.json();
      if (data.status === 0) {
        return { success: true, data: data.data, message: data.message };
      } else {
        throw new Error(data.message || 'Failed to send OTP');
      }
    } catch (error) {
      throw new Error(error.message || 'Network error during OTP sending');
    }
  }

  // Forgot Password - Step 2: Verify OTP
  async forgotPasswordVerifyOTP(username, otp) {
    try {
      const response = await fetch(`${this.baseURL}/api/forgot-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: username,
          password: "NA",
          step: "2",
          otp: otp
        }),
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

  // Forgot Password - Step 3: Change Password
  async forgotPasswordChangePassword(username, newPassword, otp) {
    try {
      // 1. Change password on remote (astro) backend
      const response = await fetch(`${this.baseURL}/api/forgot-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: username,
          password: newPassword,
          step: "3",
          otp: otp
        }),
      });

      const data = await response.json();
      if (data.status === 0) {
        // 2. Update password in local backend if user exists there
        try {
          const localUpdateResponse = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/auth/update-password`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              username: username,
              newPassword: newPassword
            }),
          });
          
          if (localUpdateResponse.ok) {
            console.log('Local password updated successfully');
          } else {
            console.warn('Local password update failed - user might not exist locally yet');
          }
        } catch (localError) {
          console.warn('Local password update error:', localError.message);
          // Don't fail the main operation if local update fails
        }

        return { success: true, data: data.data, message: data.message };
      } else {
        throw new Error(data.message || 'Password change failed');
      }
    } catch (error) {
      throw new Error(error.message || 'Network error during password change');
    }
  }

  // Change password for authenticated users (both backends)
  async changePassword(currentPassword, newPassword) {
    try {
      const currentUser = this.getCurrentUser();
      if (!currentUser) {
        throw new Error('User not authenticated');
      }

      // 1. Change password on local backend first (with current password verification)
      const localResponse = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/auth/change-password`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.getLocalToken()}`
        },
        body: JSON.stringify({
          currentPassword: currentPassword,
          newPassword: newPassword
        }),
      });

      if (!localResponse.ok) {
        const localError = await localResponse.json();
        throw new Error(localError.error || 'Current password verification failed');
      }

      // 2. If local update succeeds, we'd ideally update remote too
      // Since remote doesn't have a direct change password with current password verification,
      // we'll just return success. The user can use forgot password flow for remote if needed.
      
      return { success: true, message: 'Password changed successfully' };
    } catch (error) {
      throw new Error(error.message || 'Network error during password change');
    }
  }

  logout() {
    this.clearTokenExpiryTimer();
    this.currentUser = null;
    localStorage.removeItem('astro_user');
    localStorage.removeItem('astro_token');
    localStorage.removeItem('local_user');
    localStorage.removeItem('local_token');
  }

  getCurrentUser() {
    if (this.currentUser) return this.currentUser;

    const savedUser = localStorage.getItem('astro_user');
    if (savedUser) {
      this.currentUser = JSON.parse(savedUser);
      
      // Check if we should set a timer (in case page was refreshed)
      const token = this.getToken();
      if (token) {
        // Set timer for remaining time (assume 1 hour from login)
        // In production, you might want to store login timestamp
        this.setTokenExpiryTimer();
      }
      
      return this.currentUser;
    }
    return null;
  }

  getToken() {
    return localStorage.getItem('astro_token');
  }

  getLocalToken() {
    return localStorage.getItem('local_token');
  }

  isAuthenticated() {
    return !!this.getToken() && !!this.getCurrentUser();
  }

  // Check if token is likely expired (client-side check)
  isTokenExpired() {
    const token = this.getToken();
    if (!token) return true;
    
    // You could implement JWT token parsing here to check expiry
    // For now, we rely on the server 401 response
    return false;
  }

  async updateBirthDetails(birthData) {
    try {
      const response = await fetch(`${this.baseURL}/api/update-sso-birth-details`, {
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
        // Update astro_user in localStorage with new birth details
        let user = localStorage.getItem('astro_user');
        if (user) {
          user = JSON.parse(user);
          user.birth_date = birthData.birth_date;
          user.birth_time = birthData.birth_time;
          user.birth_place = birthData.birth_place;
          user.gender = birthData.gender;
          localStorage.setItem('astro_user', JSON.stringify(user));
          this.currentUser = user;
        }
        return { success: true };
      } else {
        const data = await response.json();
        throw new Error(data.message || 'Birth details update failed');
      }
    } catch (error) {
      if (error.message.includes('Session expired')) {
        throw error;
      }
      throw new Error(error.message || 'Network error during birth details update');
    }
  }

  // Make authenticated API request with automatic token handling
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
}

export const authService = new AuthService();