import { Platform } from 'react-native';

const API_BASE_URL = Platform.OS === 'android' 
  ? 'http://10.0.2.2:8000/api' 
  : 'http://localhost:8000/api';

export const api = {
  // Authentication
  login: async (username, password) => {
    try {
      const response = await fetch(`${API_BASE_URL}/token/obtain/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      if (!response.ok) throw new Error('Invalid credentials');
      const data = await response.json();
      return { token: data.access };
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    }
  },

  // Health Metrics
  getMetrics: async (token) => {
    return [
      { heart_rate: 70, spo2: 98, temperature: 36.5 },
      { heart_rate: 75, spo2: 97, temperature: 36.6 },
      { heart_rate: 72, spo2: 98, temperature: 36.6 },
      { heart_rate: 80, spo2: 96, temperature: 36.7 },
      { heart_rate: 85, spo2: 95, temperature: 36.8 },
      { heart_rate: 78, spo2: 97, temperature: 36.6 },
    ];
  },

  // Alerts
  getAlerts: async (token) => {
    return [];
  },

  // Profile & Config
  getProfile: async (token) => {
    return { id: 1, user: 1, role: 'CAREGIVER' };
  },

  getMe: async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/users/me/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) {
        // Fallback en cas d'erreur serveur
        return { username: "Utilisateur", email: "email@inconnu.fr" };
      }
      return await response.json();
    } catch (error) {
      console.error("getMe error:", error);
      return { username: "Mode Hors-ligne", email: "local@app.fr" };
    }
  },

  updateMe: async (token, data) => {
    try {
      const response = await fetch(`${API_BASE_URL}/users/me/`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Update failed');
      const updatedUser = await response.json();
      return { success: true, ...updatedUser };
    } catch (error) {
      console.error("updateMe error:", error);
      return { success: false };
    }
  },

  updateThresholds: async (token, id, thresholds) => {
    return { success: true };
  },

  // Device Status
  getDevices: async (token) => {
    return [{ id: 1, name: "ESP32 CardioSense", status: "CONNECTED", is_active: true }];
  },
};
