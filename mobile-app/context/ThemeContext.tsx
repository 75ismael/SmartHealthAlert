import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

type AppTheme = {
  isDark: boolean;
  accentColor: string;
  background: string;
  surface: string;
  text: string;
  subtext: string;
  border: string;
  glassBg: string;
  glassBorder: string;
};

type ThemeContextType = {
  theme: AppTheme;
  accentColor: string;
  setAccentColor: (color: string) => void;
  toggleThemeMode: () => void;
};

const DEFAULT_ACCENT = '#00E5FF';

export const darkColors = {
  background: '#0A0E17',
  surface: '#101829',
  text: '#FFFFFF',
  subtext: '#8E9BB3',
  border: 'rgba(255,255,255,0.06)',
  glassBg: 'rgba(18, 28, 48, 0.65)',
  glassBorder: 'rgba(255, 255, 255, 0.08)',
};

export const lightColors = {
  background: '#F7F9FC',
  surface: '#FFFFFF',
  text: '#1A1A2E',
  subtext: '#6B7280',
  border: 'rgba(0,0,0,0.05)',
  glassBg: 'rgba(255, 255, 255, 0.8)',
  glassBorder: 'rgba(0, 0, 0, 0.06)',
};

const ThemeContext = createContext<ThemeContextType>({
  theme: { isDark: true, accentColor: DEFAULT_ACCENT, ...darkColors },
  accentColor: DEFAULT_ACCENT,
  setAccentColor: () => {},
  toggleThemeMode: () => {},
});

export function CustomThemeProvider({ children }: { children: React.ReactNode }) {
  const [accentColor, setAccentColorState] = useState<string>(DEFAULT_ACCENT);
  const [isDark, setIsDark] = useState<boolean>(true); // Mode sombre par défaut

  useEffect(() => {
    AsyncStorage.getItem('@accent_color').then((savedColor) => {
      if (savedColor) setAccentColorState(savedColor);
    });
    AsyncStorage.getItem('@is_dark').then((savedMode) => {
      if (savedMode !== null) setIsDark(savedMode === 'true');
    });
  }, []);

  const setAccentColor = async (color: string) => {
    setAccentColorState(color);
    await AsyncStorage.setItem('@accent_color', color);
  };

  const toggleThemeMode = async () => {
    const newMode = !isDark;
    setIsDark(newMode);
    await AsyncStorage.setItem('@is_dark', newMode.toString());
  };

  const theme: AppTheme = {
    isDark,
    accentColor,
    ...(isDark ? darkColors : lightColors),
  };

  return (
    <ThemeContext.Provider value={{ theme, accentColor, setAccentColor, toggleThemeMode }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useCustomTheme = () => useContext(ThemeContext);
