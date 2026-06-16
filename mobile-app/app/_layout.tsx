import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';

import { HealthProvider } from '../context/HealthContext';
import { CustomThemeProvider } from '../context/ThemeContext';

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <CustomThemeProvider>
        <HealthProvider>
          <Stack initialRouteName="login">
            <Stack.Screen
              name="login"
              options={{ headerShown: false }}
            />

            <Stack.Screen
              name="register"
              options={{ headerShown: false }}
            />

            <Stack.Screen
              name="totp"
              options={{ headerShown: false }}
            />

            <Stack.Screen
              name="(tabs)"
              options={{ headerShown: false }}
            />

            <Stack.Screen
              name="modal"
              options={{
                presentation: 'modal',
                title: 'Modal',
              }}
            />
          </Stack>
        </HealthProvider>
      </CustomThemeProvider>

      <StatusBar style="auto" />
    </ThemeProvider>
  );
}