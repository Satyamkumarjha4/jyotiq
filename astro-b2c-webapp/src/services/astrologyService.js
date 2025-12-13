// Astrology API Service
import { authService } from './authService';

const ASTRO_API_BASE = import.meta.env.VITE_ASTRO_API_BASE_URL;

class AstrologyService {
  // Helper to get user location or default coordinates
  async getUserLocation() {
    return new Promise((resolve) => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            resolve({
              latitude: position.coords.latitude,
              longitude: position.coords.longitude
            });
          },
          () => {
            // Default to Delhi coordinates if location access denied
            resolve({ latitude: 28.6139, longitude: 77.2090 });
          }
        );
      } else {
        resolve({ latitude: 28.6139, longitude: 77.2090 });
      }
    });
  }

  // Birth Chart API
  async getBirthChart(userId, language = 'english') {
    try {
      const response = await fetch(`${ASTRO_API_BASE}/birth-chart`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('astro_token')}` },
        body: JSON.stringify({ id: userId, language })
      });

      // Check for 401 unauthorized
      if (response.status === 401) {
        authService.handleTokenExpiration();
        throw new Error('Session expired. Please login again.');
      }

      const data = await response.json();
      
      // Check for AstroRaag token expiration
      if (authService.checkAstroRaagTokenStatus(data)) {
        throw new Error('Session expired. Please login again.');
      }

      return response.status === 200 ? { success: true, data: data} : { success: false, error: data.message };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Dasha Data API
  async getDashaData(userId, language = 'english') {
    try {
      const response = await fetch(`${ASTRO_API_BASE}/dasha-data`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('astro_token')}` },
        body: JSON.stringify({ id: userId, language })
      });

      // Check for 401 unauthorized
      if (response.status === 401) {
        authService.handleTokenExpiration();
        throw new Error('Session expired. Please login again.');
      }

      const data = await response.json();
      console.log('Dasha Data Response:', data);
      
      // Check for AstroRaag token expiration
      if (authService.checkAstroRaagTokenStatus(data)) {
        throw new Error('Session expired. Please login again.');
      }
      
      if (response.status === 200) {
        return { success: true, data: data };
      } else {
        return { success: false, error: data?.message || 'Failed to fetch dasha data' };
      }
    } catch (error) {
      console.error('Dasha API Error:', error);
      return { success: false, error: error.message };
    }
  }

  // Transit Data API
  async getTransitData(userId, latitude, longitude, language = 'english') {
    try {
      const response = await fetch(`${ASTRO_API_BASE}/transit-data`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('astro_token')}` },
        body: JSON.stringify({ id: userId, latitude, longitude, language })
      });

      // Check for 401 unauthorized
      if (response.status === 401) {
        authService.handleTokenExpiration();
        throw new Error('Session expired. Please login again.');
      }

      const data = await response.json();
      
      // Check for AstroRaag token expiration
      if (authService.checkAstroRaagTokenStatus(data)) {
        throw new Error('Session expired. Please login again.');
      }

      return data.status === 0 ? { success: true, data: data.data } : { success: false, error: data.message };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Navatara Data API
  async getNavataraData(userId, language = 'english') {
    try {
      const response = await fetch(`${ASTRO_API_BASE}/navatara-data`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('astro_token')}` },
        body: JSON.stringify({ id: userId, language })
      });

      // Check for 401 unauthorized
      if (response.status === 401) {
        authService.handleTokenExpiration();
        throw new Error('Session expired. Please login again.');
      }

      const data = await response.json();
      
      // Check for AstroRaag token expiration
      if (authService.checkAstroRaagTokenStatus(data)) {
        throw new Error('Session expired. Please login again.');
      }

      return data.status === 0 ? { success: true, data: data.data } : { success: false, error: data.message };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Divisional Charts API
  async getDivisionalChart(chartType, userId, language = 'english') {
    try {
      const response = await fetch(`${ASTRO_API_BASE}/charts/${chartType}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('astro_token')}` },
        body: JSON.stringify({ id: userId, language })
      });

      // Check for 401 unauthorized
      if (response.status === 401) {
        authService.handleTokenExpiration();
        throw new Error('Session expired. Please login again.');
      }

      const data = await response.json();
      
      // Check for AstroRaag token expiration
      if (authService.checkAstroRaagTokenStatus(data)) {
        throw new Error('Session expired. Please login again.');
      }

      return response.status === 200 ? { success: true, data: data } : { success: false, error: data };
    } catch (error) {
      return { success: false, error: error };
    }
  }

  // Current Hora Prediction API
  async getCurrentHoraPrediction(latitude, longitude, language = 'english') {
    try {
      const response = await fetch(`${ASTRO_API_BASE}/current-hora-prediction`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('astro_token')}` },
        body: JSON.stringify({ latitude, longitude, language })
      });

      // Check for 401 unauthorized
      if (response.status === 401) {
        authService.handleTokenExpiration();
        throw new Error('Session expired. Please login again.');
      }

      const data = await response.json();
      
      // Check for AstroRaag token expiration
      if (authService.checkAstroRaagTokenStatus(data)) {
        throw new Error('Session expired. Please login again.');
      }

      return data.status === 0 ? { success: true, data: data.data } : { success: false, error: data.message };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Panchang Data API
  async getPanchangData(latitude, longitude, language = 'english') {
    try {
      const response = await fetch(`${ASTRO_API_BASE}/panchang-data`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('astro_token')}` },
        body: JSON.stringify({ latitude, longitude, language })
      });

      // Check for 401 unauthorized
      if (response.status === 401) {
        authService.handleTokenExpiration();
        throw new Error('Session expired. Please login again.');
      }
      
      const data = await response.json();
      
      // Check for AstroRaag token expiration
      if (authService.checkAstroRaagTokenStatus(data)) {
        throw new Error('Session expired. Please login again.');
      }
      
      if (data.status === 0) {
        return { success: true, data: data.data };
      } else {
        return { success: false, error: data.message || 'Failed to fetch panchang data' };
      }
    } catch (error) {
      console.error('Panchang API Error:', error);
      return { success: false, error: error.message };
    }
  }

  // Good Bad Times API
  async getGoodBadTimes(latitude, longitude, language = 'english') {
    try {
      const response = await fetch(`${ASTRO_API_BASE}/good-bad-times`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('astro_token')}` },
        body: JSON.stringify({ latitude, longitude, language })
      });

      // Check for 401 unauthorized
      if (response.status === 401) {
        authService.handleTokenExpiration();
        throw new Error('Session expired. Please login again.');
      }

      const data = await response.json();
      
      // Check for AstroRaag token expiration
      if (authService.checkAstroRaagTokenStatus(data)) {
        throw new Error('Session expired. Please login again.');
      }

      return data.status === 0 ? { success: true, data: data.data } : { success: false, error: data.message };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}

export const astrologyService = new AstrologyService();
