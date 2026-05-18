import { Platform } from 'react-native';

const API_BASE_URL = Platform.OS === 'android' 
  ? 'http://10.0.2.2:8000/api' 
  : 'http://localhost:8000/api';

export const api = {
  // Authentication
  login: async (username, password) => {
    try {
      const response = await fetch(`${API_BASE_URL}/login/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      if (!response.ok) throw new Error('Identifiants invalides');
      return await response.json(); // Returns { token: '...' }
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  },

  // Health Metrics
  getMetrics: async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/metrics/`, {
        headers: { 'Authorization': `Token ${token}` },
      });
      return await response.json();
    } catch (error) {
      console.error('Fetch metrics error:', error);
      throw error;
    }
  },

  // Alerts
  getAlerts: async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/alerts/`, {
        headers: { 'Authorization': `Token ${token}` },
      });
      return await response.json();
    } catch (error) {
      console.error('Fetch alerts error:', error);
      throw error;
    }
  },

  // Profile & Config
  getProfile: async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/profiles/`, {
        headers: { 'Authorization': `Token ${token}` },
      });
      const data = await response.json();
      return data[0]; // Return the first profile for the user
    } catch (error) {
      console.error('Fetch profile error:', error);
      throw error;
    }
  },

  updateThresholds: async (token, id, thresholds) => {
    try {
      const response = await fetch(`${API_BASE_URL}/thresholds/${id}/`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Token ${token}` 
        },
        body: JSON.stringify(thresholds),
      });
      return await response.json();
    } catch (error) {
      console.error('Update thresholds error:', error);
      throw error;
    }
  },

  // Device Status
  getDevices: async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/devices/`, {
        headers: { 'Authorization': `Token ${token}` },
      });
      return await response.json();
    } catch (error) {
      console.error('Fetch devices error:', error);
      throw error;
    }
  },
};
