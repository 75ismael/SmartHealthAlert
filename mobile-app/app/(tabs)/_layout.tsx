import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { View, Text, StyleSheet } from 'react-native';
import { BlurView } from 'expo-blur';
import { useCustomTheme } from '@/context/ThemeContext';
import { useHealth } from '@/context/HealthContext';

/* ── alert badge (red dot) ───────────────────────────────────── */
function AlertBadge({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <View style={badge.dot}>
      <Text style={badge.label}>{count > 9 ? '9+' : count}</Text>
    </View>
  );
}

/* ── custom tab icon with optional badge ─────────────────────── */
function TabIcon({
  name,
  color,
  size,
  badgeCount = 0,
}: {
  name: string;
  color: string;
  size: number;
  badgeCount?: number;
}) {
  return (
    <View style={tabIcon.wrapper}>
      <Ionicons name={name as any} size={size} color={color} />
      <AlertBadge count={badgeCount} />
    </View>
  );
}

/* ── layout ──────────────────────────────────────────────────── */
export default function TabLayout() {
  const { theme, accentColor } = useCustomTheme();
  const { unreadAlertsCount } = useHealth();

  const pendingAlerts = unreadAlertsCount || 0;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: accentColor,
        tabBarInactiveTintColor: theme.isDark ? 'rgba(255,255,255,0.28)' : 'rgba(0,0,0,0.38)',
        tabBarStyle: {
          position: 'absolute',
          backgroundColor: 'transparent',
          borderTopWidth: 0,
          elevation: 0,
          height: 92,
        },
        tabBarBackground: () => (
          <BlurView
            intensity={theme.isDark ? 60 : 80}
            tint={theme.isDark ? "dark" : "light"}
            style={StyleSheet.absoluteFill}
          />
        ),
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '600',
          letterSpacing: 0.3,
          marginTop: 2,
        },
        tabBarItemStyle: {
          paddingBottom: 10,
          paddingTop: 8,
        },
      }}
    >
      {/* ── Accueil ── */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Accueil',
          tabBarIcon: ({ color, size, focused }) => (
            <TabIcon
              name={focused ? 'home' : 'home-outline'}
              color={color}
              size={size}
            />
          ),
        }}
      />

      {/* ── Ajouter patient ── */}
      <Tabs.Screen
        name="add-patient"
        options={{
          href: null,
          title: 'Patient',
          tabBarIcon: ({ color, size, focused }) => (
            <TabIcon
              name={focused ? 'person-add' : 'person-add-outline'}
              color={color}
              size={size}
            />
          ),
        }}
      />

      {/* ── Alertes (with badge) ── */}
      <Tabs.Screen
        name="alerts"
        options={{
          title: 'Alertes',
          tabBarIcon: ({ color, size, focused }) => (
            <TabIcon
              name={focused ? 'warning' : 'warning-outline'}
              color={color}
              size={size}
              badgeCount={pendingAlerts}
            />
          ),
        }}
      />

      {/* ── Système / Profile ── */}
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Système',
          tabBarIcon: ({ color, size, focused }) => (
            <TabIcon
              name={focused ? 'settings' : 'settings-outline'}
              color={color}
              size={size}
            />
          ),
        }}
      />

      {/* ── Rapports ── */}
      <Tabs.Screen
        name="reports"
        options={{
          title: 'Rapports',
          tabBarIcon: ({ color, size, focused }) => (
            <TabIcon
              name={focused ? 'bar-chart' : 'bar-chart-outline'}
              color={color}
              size={size}
            />
          ),
        }}
      />

      {/* ── Liste patients ── */}
      <Tabs.Screen
        name="patients"
        options={{
          title: 'Patients',
          tabBarIcon: ({ color, size, focused }) => (
            <TabIcon
              name={focused ? 'people' : 'people-outline'}
              color={color}
              size={size}
            />
          ),
        }}
      />
    </Tabs>
  );
}

/* ── badge styles ────────────────────────────────────────────── */
const badge = StyleSheet.create({
  dot: {
    position: 'absolute',
    top: -4,
    right: -6,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#FF3366',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 3,
    borderWidth: 1.5,
    borderColor: '#0A0E17',
  },
  label: {
    color: '#fff',
    fontSize: 9,
    fontWeight: '800',
  },
});

const tabIcon = StyleSheet.create({
  wrapper: {
    position: 'relative',
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
});