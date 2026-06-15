import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '@/services/api';

const HealthContext = createContext<any>(null);

export function HealthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [metrics, setMetrics] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [device, setDevice] = useState<any>(null);
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  const login = async (username, password) => {
    setIsLoading(true);
    try {
      const data = await api.login(username, password);
      setToken(data.token);
      return true;
    } catch (error) {
      console.error(error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const refreshData = async () => {
    if (!token) return;
    try {
      const [m, a, d, u] = await Promise.all([
        api.getMetrics(token),
        api.getAlerts(token),
        api.getDevices(token),
        api.getMe(token)
      ]);
      setMetrics(m);
      setAlerts(a);
      setDevice(d[0]);
      setUser(u);
    } catch (error) {
      console.error('Data refresh error:', error);
    }
  };

  useEffect(() => {
    if (token) {
      refreshData();
      const interval = setInterval(refreshData, 5000); // Poll every 5s
      return () => clearInterval(interval);
    }
  }, [token]);

  return (
    <HealthContext.Provider value={{ 
      token, metrics, alerts, device, user, setUser, isLoading, login, refreshData 
    }}>
      {children}
    </HealthContext.Provider>
  );
}

export const useHealth = () => useContext(HealthContext);
