import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Audio } from 'expo-av';
import { api } from '@/services/api';
import { registerForPushNotificationsAsync } from '@/services/notifications';

const TOKEN_KEY = '@sha_token';

const HealthContext = createContext<any>(null);

export function HealthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken]       = useState<string | null>(null);
  const [patients, setPatients] = useState<any[]>([]);
  const [metrics, setMetrics]   = useState<any[]>([]);
  const [alerts, setAlerts]     = useState<any[]>([]);
  const [device, setDevice]     = useState<any>(null);
  const [user, setUser]         = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const appState    = useRef(AppState.currentState);
  const knownAlertIds = useRef<Set<string>>(new Set());

  // ── Restore token on startup ─────────────────────────────────────────────
  useEffect(() => {
    AsyncStorage.getItem(TOKEN_KEY).then((saved) => {
      if (saved) setToken(saved);
    });
  }, []);

  // ── Login ────────────────────────────────────────────────────────────────
  const login = async (username: string, password: string) => {
    setIsLoading(true);
    try {
      const data = await api.login(username, password);
      await AsyncStorage.setItem(TOKEN_KEY, data.token);
      setToken(data.token);
      return { success: true, token: data.token };
    } catch (error) {
      console.error('[HealthContext] login error:', error);
      return { success: false };
    } finally {
      setIsLoading(false);
    }
  };

  // ── Logout ───────────────────────────────────────────────────────────────
  const logout = async () => {
    await AsyncStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setPatients([]);
    setMetrics([]);
    setAlerts([]);
    setDevice(null);
    setUser(null);
  };

  // ── Alarm playback ────────────────────────────────────────────────────────
  const triggerAlarmSound = async () => {
    try {
      await Audio.setAudioModeAsync({
        playsInSilentModeIOS: true,
        staysActiveInBackground: true,
      });
      const { sound } = await Audio.Sound.createAsync(
        require('../assets/alarm.wav')
      );
      await sound.playAsync();
      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && status.didJustFinish) {
          sound.unloadAsync();
        }
      });
    } catch (error) {
      console.error('[HealthContext] Failed to play alarm sound:', error);
    }
  };

  // ── Data refresh ─────────────────────────────────────────────────────────
  const refreshData = async (currentToken?: string) => {
    const tok = currentToken ?? token;
    if (!tok) return;
    try {
      const [pts, m, a, d, u] = await Promise.all([
        api.getPatients(tok),
        api.getMetrics(tok),
        api.getAlerts(tok),
        api.getDevices(tok),
        api.getMe(tok),
      ]);
      
      const patientsList = Array.isArray(pts) ? pts : [];
      setPatients(patientsList);
      
      if (patientsList.length === 0) {
        // Strictement vide si aucun patient n'est lié à cet encadrant
        setMetrics([]);
        setAlerts([]);
        setDevice(null);
      } else {
        setMetrics(Array.isArray(m) ? m : []);
        
        const newAlerts = Array.isArray(a) ? a : [];
        const isFirstLoad = knownAlertIds.current.size === 0;
        let playAlertSound = false;

        newAlerts.forEach((alert: any) => {
          const alertId = String(alert.id);
          const type = alert.alert_type || alert.type || 'INCONNU';
          const status = alert.status_alert || alert.status || 'LEVEE';

          if (!knownAlertIds.current.has(alertId)) {
            knownAlertIds.current.add(alertId);
            // Si ce n'est pas le premier chargement, et que l'alerte est critique et non traitée (LEVEE)
            if (!isFirstLoad && (type === 'CHUTE' || type === 'SOS') && status === 'LEVEE') {
              playAlertSound = true;
            }
          }
        });

        if (playAlertSound) {
          triggerAlarmSound();
        }

        setAlerts(newAlerts);
        setDevice(Array.isArray(d) && d.length > 0 ? d[0] : null);
      }
      setUser(u);
    } catch (error) {
      console.error('[HealthContext] refreshData error:', error);
    }
  };

  // ── Watchdog : detects device offline if last ping > 30s ─────────────────
  const checkDeviceWatchdog = () => {
    setDevice((prev: any) => {
      if (!prev) return prev;
      const lastSeen = prev.last_ping ? new Date(prev.last_ping).getTime() : null;
      if (lastSeen && Date.now() - lastSeen > 30000) {
        return { ...prev, status: 'OFFLINE', is_active: false };
      }
      return prev;
    });
  };

  // ── Start / stop polling (2 s interval — CDC REC-04) ─────────────────────
  const startPolling = (tok: string) => {
    stopPolling();
    refreshData(tok);
    intervalRef.current = setInterval(() => {
      refreshData(tok);
      checkDeviceWatchdog();
    }, 2000); // ← CDC requires < 2 s
  };

  const stopPolling = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  // ── React to token changes ────────────────────────────────────────────────
  useEffect(() => {
    if (token) {
      startPolling(token);
      // Enregistrer pour les push notifications et envoyer le token au backend
      registerForPushNotificationsAsync().then((pushToken) => {
        if (pushToken) {
          api.registerPushToken(token, pushToken);
        }
      });
    } else {
      stopPolling();
    }
    return stopPolling;
  }, [token]);

  // ── Pause polling when app goes to background ─────────────────────────────
  useEffect(() => {
    const sub = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      if (appState.current.match(/active/) && nextState === 'background') {
        stopPolling();
      } else if (appState.current === 'background' && nextState === 'active') {
        if (token) startPolling(token);
      }
      appState.current = nextState;
    });
    return () => sub.remove();
  }, [token]);

  // ── Context value ────────────────────────────────────────────────────────
  return (
    <HealthContext.Provider
      value={{
        token, patients, metrics, alerts, device, user,
        setUser, isLoading,
        login, logout, refreshData,
        // Convenience: count of unread alerts
        unreadAlertsCount: alerts.filter((a: any) => (a.status_alert || a.status) === 'LEVEE').length,
      }}
    >
      {children}
    </HealthContext.Provider>
  );
}

export const useHealth = () => useContext(HealthContext);
