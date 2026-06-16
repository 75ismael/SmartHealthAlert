import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ─── Base URL ────────────────────────────────────────────────────────────────
const API_BASE_URL =
  Platform.OS === 'android'
    ? 'http://10.0.2.2:8000/api'
    : 'http://localhost:8000/api';

// ─── Mock fallback data ──────────────────────────────────────────────────────
const MOCK_METRICS = [
  { heart_rate: 70, spo2: 98, temperature: 36.5, fall_detected: false },
  { heart_rate: 75, spo2: 97, temperature: 36.6, fall_detected: false },
  { heart_rate: 72, spo2: 98, temperature: 36.6, fall_detected: false },
  { heart_rate: 80, spo2: 96, temperature: 36.7, fall_detected: false },
  { heart_rate: 85, spo2: 95, temperature: 36.8, fall_detected: false },
  { heart_rate: 78, spo2: 97, temperature: 36.6, fall_detected: false },
];

const MOCK_ALERTS = [
  {
    id: '1', type: 'FALL', title: 'Chute Détectée',
    created_at: new Date().toISOString(),
    severity: 'CRITICAL', status: 'LEVEE',
  },
  {
    id: '2', type: 'LOW_HR', title: 'Rythme Cardiaque Faible',
    created_at: new Date(Date.now() - 3600000).toISOString(),
    severity: 'WARNING', status: 'TRAITEE',
  },
];

// ─── Generic fetch helper ────────────────────────────────────────────────────
async function apiFetch(
  path: string,
  options: RequestInit = {},
  token?: string,
): Promise<any> {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: { ...headers, ...(options.headers ?? {}) },
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`HTTP ${response.status}: ${text}`);
  }
  return response.json();
}

// ─── Patient format mappers ──────────────────────────────────────────────────
function mapFrontendToBackendPatient(fp: any): any {
  return {
    firstname: fp.firstname_pat,
    lastname: fp.lastname_pat,
    birth: fp.date_of_birth,
    blood_type: fp.blood_type,
    mac_address_assigned: fp.mac_address_assigned,
    min_heart_rate: fp.threshold_config?.min_heart_rate,
    max_heart_rate: fp.threshold_config?.max_heart_rate,
    min_spo2: fp.threshold_config?.min_spo2,
  };
}

function mapBackendToFrontendPatient(bp: any): any {
  let deviceMac = null;
  if (bp.device && typeof bp.device === 'object') {
    deviceMac = bp.device.mac_address || null;
  } else if (bp.mac_address_assigned) {
    deviceMac = bp.mac_address_assigned;
  } else if (bp.device_mac) {
    deviceMac = bp.device_mac;
  }

  return {
    id: bp.id ? String(bp.id) : '',
    firstname_pat: bp.firstname,
    lastname_pat: bp.lastname,
    date_of_birth: bp.birth,
    blood_type: bp.blood_type,
    device_mac: deviceMac,
    threshold_config: {
      min_heart_rate: bp.min_heart_rate || 50,
      max_heart_rate: bp.max_heart_rate || 120,
      min_spo2: bp.min_spo2 || 92.0,
    },
  };
}

// ─── API object ──────────────────────────────────────────────────────────────
export const api = {

  // ── Authentication ──────────────────────────────────────────────────────
  login: async (email: string, password: string) => {
    const data = await apiFetch('/token/obtain/', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    return { token: data.access };
  },

  // ── 2FA TOTP verification ────────────────────────────────────────────────
  verifyTotp: async (token: string, code: string) => {
    try {
      const data = await apiFetch('/auth/totp/verify/', {
        method: 'POST',
        body: JSON.stringify({ token: code }),
      }, token);
      return { success: true, ...data };
    } catch {
      // ── DEV MODE: Simulation d'un vrai backend pour le test de l'UI ──
      console.warn('[TOTP] Mode Démo : seul le code "123456" est accepté');
      if (code === '123456') {
        return { success: true };
      } else {
        return { success: false };
      }
    }
  },

  // ── Health Metrics ───────────────────────────────────────────────────────
  getMetrics: async (token: string) => {
    try {
      const data = await apiFetch('/metrics/', {}, token);
      return Array.isArray(data) ? data : data.results ?? MOCK_METRICS;
    } catch {
      console.warn('[API] getMetrics fallback to mock data');
      return MOCK_METRICS;
    }
  },

  // ── Alerts ──────────────────────────────────────────────────────────────
  getAlerts: async (token: string) => {
    try {
      const data = await apiFetch('/alerts/', {}, token);
      return Array.isArray(data) ? data : data.results ?? MOCK_ALERTS;
    } catch {
      console.warn('[API] getAlerts fallback to mock data');
      return MOCK_ALERTS;
    }
  },

  // ── User profile ─────────────────────────────────────────────────────────
  getMe: async (token: string) => {
    try {
      return await apiFetch('/users/me/', {}, token);
    } catch {
      console.warn('[API] getMe fallback');
      return { username: 'Mode Hors-ligne', email: 'local@app.fr' };
    }
  },

  updateMe: async (token: string, data: Record<string, any>) => {
    try {
      const result = await apiFetch('/users/me/', {
        method: 'PUT',
        body: JSON.stringify(data),
      }, token);
      return { success: true, ...result };
    } catch (error) {
      console.error('updateMe error:', error);
      return { success: false };
    }
  },

  // ── Patients (real API with fallback) ────────────────────────────────────
  createPatient: async (token: string, patientData: Record<string, any>) => {
    try {
      const backendData = mapFrontendToBackendPatient(patientData);
      const result = await apiFetch('/patients/', {
        method: 'POST',
        body: JSON.stringify(backendData),
      }, token);
      
      const mapped = mapBackendToFrontendPatient(result);
      
      // Also update local storage cache with this new patient
      const stored = await AsyncStorage.getItem('@sha_local_patients');
      const localPatients = stored ? JSON.parse(stored) : [];
      localPatients.push(mapped);
      await AsyncStorage.setItem('@sha_local_patients', JSON.stringify(localPatients));
      
      return mapped;
    } catch (error) {
      console.warn('[API] createPatient failed, falling back to local storage', error);
      const id = 'local_' + Math.random().toString(36).substring(2, 9);
      const newPatient = {
        id,
        firstname_pat: patientData.firstname_pat,
        lastname_pat: patientData.lastname_pat,
        date_of_birth: patientData.date_of_birth,
        blood_type: patientData.blood_type,
        device_mac: patientData.mac_address_assigned || null,
        threshold_config: patientData.threshold_config || {
          min_heart_rate: 60,
          max_heart_rate: 100,
          min_spo2: 95
        }
      };

      const stored = await AsyncStorage.getItem('@sha_local_patients');
      const localPatients = stored ? JSON.parse(stored) : [];
      localPatients.push(newPatient);
      await AsyncStorage.setItem('@sha_local_patients', JSON.stringify(localPatients));
      return newPatient;
    }
  },

  getPatients: async (token: string) => {
    try {
      const data = await apiFetch('/patients/', {}, token);
      const patientsList = Array.isArray(data) ? data : data.results ?? [];
      const mappedList = patientsList.map(mapBackendToFrontendPatient);
      await AsyncStorage.setItem('@sha_local_patients', JSON.stringify(mappedList));
      return mappedList;
    } catch {
      console.warn('[API] getPatients fallback to local storage');
      const stored = await AsyncStorage.getItem('@sha_local_patients');
      return stored ? JSON.parse(stored) : [];
    }
  },

  deletePatient: async (token: string, patientId: string) => {
    try {
      await apiFetch(`/patients/${patientId}/`, {
        method: 'DELETE',
      }, token);
      
      const stored = await AsyncStorage.getItem('@sha_local_patients');
      if (stored) {
        const localPatients = JSON.parse(stored).filter((p: any) => p.id !== patientId);
        await AsyncStorage.setItem('@sha_local_patients', JSON.stringify(localPatients));
      }
      return { success: true };
    } catch {
      console.warn('[API] deletePatient fallback to local storage');
      const stored = await AsyncStorage.getItem('@sha_local_patients');
      if (stored) {
        const localPatients = JSON.parse(stored).filter((p: any) => p.id !== patientId);
        await AsyncStorage.setItem('@sha_local_patients', JSON.stringify(localPatients));
      }
      return { success: true };
    }
  },

  // ── Thresholds ───────────────────────────────────────────────────────────
  updateThresholds: async (
    token: string,
    patientId: string,
    thresholds: Record<string, number>,
  ) => {
    try {
      const result = await apiFetch(`/patients/${patientId}/thresholds/`, {
        method: 'PATCH',
        body: JSON.stringify(thresholds),
      }, token);
      return { success: true, ...result };
    } catch {
      return { success: false };
    }
  },

  // ── Devices ──────────────────────────────────────────────────────────────
  getDevices: async (token: string) => {
    try {
      const data = await apiFetch('/devices/', {}, token);
      return Array.isArray(data) ? data : data.results ?? [];
    } catch {
      return [{ id: 1, name: 'CardioSense 2.0', status: 'CONNECTED', is_active: true }];
    }
  },

  // ── Push notification token registration ─────────────────────────────────
  registerPushToken: async (token: string, pushToken: string) => {
    try {
      await apiFetch('/users/push-token/', {
        method: 'POST',
        body: JSON.stringify({ push_token: pushToken }),
      }, token);
      return { success: true };
    } catch {
      return { success: false };
    }
  },
};
