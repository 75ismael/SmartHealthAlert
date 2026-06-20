import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, useWindowDimensions, ScrollView, StatusBar, RefreshControl, TouchableOpacity } from 'react-native';
import { useHealth } from '@/context/HealthContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LineChart } from 'react-native-chart-kit';
import { GlassCard } from '@/components/ui/GlassCard';
import { AnimatedHeart } from '@/components/ui/AnimatedHeart';
import { PulsingDot } from '@/components/ui/PulsingDot';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useCustomTheme } from '@/context/ThemeContext';

export default function HomeScreen() {
  const { theme, accentColor } = useCustomTheme();
  const { patients, metrics, device, user, isLoading, refreshData } = useHealth();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  // Live clock
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  const timeStr = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const dateStr = now.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

  const chartData = metrics && metrics.length > 5
    ? metrics.slice(-6).map((m: any) => m.heart_rate ?? m.bpm)
    : [70, 75, 72, 80, 85, 78];

  const chartLabels = metrics && metrics.length > 5
    ? metrics.slice(-6).map((_: any, i: number) => `T-${5 - i}`)
    : ['T-5', 'T-4', 'T-3', 'T-2', 'T-1', 'Now'];

  const latestMetric = metrics && metrics.length > 0 ? metrics[metrics.length - 1] : null;
  const bpm = latestMetric?.heart_rate ?? latestMetric?.bpm ?? 78;
  const spo2 = latestMetric?.spo2 ?? 98;
  const temperature = latestMetric?.temperature ?? 36.6;
  const isNormal = bpm >= 60 && bpm <= 100;
  const fallDetected = latestMetric?.fall_detected === true;

  const deviceName = device?.name ?? 'CardioSense 2.0';
  const isDeviceConnected = device?.status === 'CONNECTED' || device?.is_active;

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bonjour';
    if (hour < 18) return 'Bon après-midi';
    return 'Bonsoir';
  };

  // ─── Heart Rate Card ──────────────────────────────────────────────
  const renderHeartRateCard = () => (
    <GlassCard style={styles.cardSpacing}>
      <View style={styles.cardHeaderRow}>
        <Ionicons name="heart-outline" size={18} color={theme.text} />
        <Text style={[styles.cardLabel, { color: theme.text }]}>Fréquence cardiaque</Text>
      </View>

      <View style={styles.heartRow}>
        {/* Left: BPM + status */}
        <View style={styles.heartDataCol}>
          <View style={styles.bpmRow}>
            <Text style={[styles.bpm, { color: theme.text }]}>{bpm}</Text>
            <Text style={[styles.bpmUnit, { color: theme.subtext }]}>BPM</Text>
          </View>

          <View
            style={[
              styles.statusBadge,
              { backgroundColor: isNormal ? 'rgba(0, 230, 118, 0.12)' : 'rgba(255, 51, 102, 0.12)' },
            ]}
          >
            <Text
              style={[
                styles.statusText,
                { color: isNormal ? '#00E676' : '#FF3366' },
              ]}
            >
              {isNormal ? 'Normal ●' : 'Anomalie ●'}
            </Text>
          </View>

          <Text style={[styles.realTimeLabel, { color: theme.subtext }]}>Mesure en temps réel</Text>
        </View>

        {/* Right: Animated Heart */}
        <AnimatedHeart bpm={bpm} size={52} color={isNormal ? '#00E676' : '#FF3366'} />
      </View>

      {/* Info bar */}
      <View style={[styles.infoBar, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Text style={[styles.infoText, { color: theme.subtext }]}>ⓘ Plage normale: 60–100 BPM</Text>
        <Text style={[styles.infoValue, { color: accentColor }]}>60–100 BPM</Text>
      </View>
    </GlassCard>
  );

  // ─── ECG Chart Card ───────────────────────────────────────────────
  const renderECGCard = () => (
    <GlassCard style={styles.cardSpacing}>
      <View style={styles.ecgHeader}>
        <View style={styles.cardHeaderRow}>
          <Ionicons name="pulse-outline" size={18} color={theme.text} />
          <Text style={[styles.cardLabel, { color: theme.text }]}>ECG en temps réel</Text>
        </View>
        <Text style={[styles.gain, { color: theme.subtext }]}>Gain: 10mm/mV</Text>
      </View>

      <LineChart
        data={{
          labels: chartLabels,
          datasets: [{ data: chartData }],
        }}
        width={isTablet ? (width > 1000 ? 900 : width - 100) : width - 80}
        height={220}
        yAxisSuffix=" bpm"
        chartConfig={{
          backgroundColor: 'transparent',
          backgroundGradientFromOpacity: 0,
          backgroundGradientToOpacity: 0,
          decimalPlaces: 0,
          color: (opacity = 1) => `rgba(${theme.isDark ? '0, 229, 255' : '0, 0, 0'}, ${opacity})`,
          labelColor: (opacity = 1) => theme.subtext,
          style: {
            borderRadius: 16,
          },
          propsForDots: {
            r: '5',
            strokeWidth: '2',
            stroke: accentColor,
          },
          propsForBackgroundLines: {
            stroke: theme.border,
          },
        }}
        bezier
        style={{
          marginVertical: 8,
          borderRadius: 16,
          alignSelf: 'center',
        }}
      />

      {/* Device status */}
      <View style={[styles.deviceStatusRow, { borderTopColor: theme.border }]}>
        <View style={styles.statusDotRow}>
          <PulsingDot
            color={isDeviceConnected ? '#00E676' : '#FF3366'}
            size={7}
          />
          <Text style={[styles.deviceName, { marginLeft: 18, color: theme.text }]}>{deviceName}</Text>
        </View>
        <View
          style={[
            styles.connBadge,
            {
              backgroundColor: isDeviceConnected
                ? 'rgba(0, 230, 118, 0.1)'
                : 'rgba(255, 51, 102, 0.1)',
            },
          ]}
        >
          <Text
            style={[
              styles.connBadgeText,
              { color: isDeviceConnected ? '#00E676' : '#FF3366' },
            ]}
          >
            {isDeviceConnected ? 'Connecté' : 'Déconnecté'}
          </Text>
        </View>
      </View>
    </GlassCard>
  );

  // ─── Fall Detection Banner ─────────────────────────────────────────
  const renderFallDetectionBanner = () => {
    if (!fallDetected) return null;
    return (
      <View style={[styles.fallBanner, { shadowColor: '#FF3366' }]}>
        <Ionicons name="warning" size={32} color="#FFF" style={styles.fallIcon} />
        <View style={styles.fallTextCol}>
          <Text style={styles.fallTitle}>CHUTE DÉTECTÉE</Text>
          <Text style={styles.fallSubtitle}>Impact et immobilité enregistrés par le capteur MPU6050.</Text>
        </View>
      </View>
    );
  };

  // ─── Mini Metric Cards ────────────────────────────────────────────
  const renderAdditionalMetrics = () => (
    <View style={isTablet ? styles.tabletMetricsRow : styles.metricsRow}>
      {/* SpO2 */}
      <GlassCard style={[styles.miniCard, isTablet && styles.tabletMiniCard]}>
        <Ionicons name="water-outline" size={24} color={theme.subtext} style={{ marginBottom: 8 }} />
        <Text style={[styles.miniLabel, { color: theme.subtext }]}>Oxygène (SpO2)</Text>
        <Text style={[styles.miniValue, { color: theme.text }]}>{spo2}%</Text>
        <View style={[styles.miniBar, { backgroundColor: theme.border }]}>
          <View style={[styles.miniBarFill, { width: `${spo2}%`, backgroundColor: accentColor }]} />
        </View>
      </GlassCard>

      {/* Temperature */}
      <GlassCard style={[styles.miniCard, isTablet && styles.tabletMiniCard]}>
        <Ionicons name="thermometer-outline" size={24} color={theme.subtext} style={{ marginBottom: 8 }} />
        <Text style={[styles.miniLabel, { color: theme.subtext }]}>Température</Text>
        <Text style={[styles.miniValue, { color: theme.text }]}>{temperature}°C</Text>
        <View style={[styles.miniBar, { backgroundColor: theme.border }]}>
          <View
            style={[
              styles.miniBarFill,
              {
                width: `${Math.min(((temperature as number) / 42) * 100, 100)}%`,
                backgroundColor:
                  (temperature as number) > 37.5 ? '#FF3366' : '#00E676',
              },
            ]}
          />
        </View>
      </GlassCard>
    </View>
  );

  // ─── Layout ───────────────────────────────────────────────────────
  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]} edges={['top']}>
      <StatusBar barStyle={theme.isDark ? "light-content" : "dark-content"} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={refreshData} tintColor={accentColor} />
        }
      >
        <View style={[styles.container, isTablet && styles.tabletWidthLimit]}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTopRow}>
              <Text style={[styles.title, { color: theme.text }]}>Monitoring</Text>
              <View style={styles.liveBadge}>
                <PulsingDot color="#00E676" size={6} />
                <Text style={styles.liveText}>LIVE</Text>
              </View>
            </View>
           </View>

          {(!patients || patients.length === 0) ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="people-outline" size={60} color={theme.subtext} style={{ marginBottom: 20 }} />
              <Text style={[styles.emptyTitle, { color: theme.text }]}>Aucun patient</Text>
              <Text style={[styles.emptySubtitle, { color: theme.subtext }]}>
                Vous devez associer un bracelet pour commencer le suivi médical.
              </Text>
              <TouchableOpacity 
                style={[styles.emptyButton, { borderColor: accentColor }]}
                onPress={() => router.navigate('/add-patient')}
                activeOpacity={0.8}
              >
                <Ionicons name="add-circle-outline" size={20} color={theme.text} style={{ marginRight: 8 }} />
                <Text style={[styles.emptyButtonText, { color: theme.text }]}>Ajouter un patient</Text>
              </TouchableOpacity>
            </View>
          ) : isTablet ? (
            <View style={styles.tabletGrid}>
              <View style={styles.tabletCol}>
                {renderFallDetectionBanner()}
                {renderHeartRateCard()}
              </View>
              <View style={styles.tabletCol}>
                {renderECGCard()}
                {renderAdditionalMetrics()}
              </View>
            </View>
          ) : (
            <View style={styles.mobileLayout}>
              {renderFallDetectionBanner()}
              {renderHeartRateCard()}
              {renderECGCard()}
              {renderAdditionalMetrics()}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  /* ── Root ─────────────────────── */
  safeArea: {
    flex: 1,
    backgroundColor: '#0A0E17',
  },
  scrollContent: {
    flexGrow: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 100,
    width: '100%',
  },
  tabletWidthLimit: {
    maxWidth: 1000,
    alignSelf: 'center',
  },

  /* ── Header ───────────────────── */
  header: {
    marginBottom: 24,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(0, 230, 118, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.2)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  liveText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#00E676',
    letterSpacing: 1.2,
  },
  subtitle: {
    fontSize: 14,
    color: '#8E9BB3',
    marginTop: 6,
    letterSpacing: 0.2,
    textTransform: 'capitalize',
  },
  clock: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 2,
    fontVariant: ['tabular-nums'],
    letterSpacing: 1,
  },

  /* ── Card wrapper ─────────────── */
  cardSpacing: {
    marginBottom: 20,
  },

  /* ── Heart Rate Card ──────────── */
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  cardLabel: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  heartRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heartDataCol: {
    flex: 1,
  },
  bpmRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 6,
  },
  bpm: {
    fontSize: 52,
    fontWeight: 'bold',
    color: '#FFFFFF',
    lineHeight: 56,
  },
  bpmUnit: {
    fontSize: 20,
    fontWeight: '500',
    color: '#8E9BB3',
    marginBottom: 6,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginTop: 10,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '700',
  },
  realTimeLabel: {
    fontSize: 13,
    color: '#8E9BB3',
    marginTop: 8,
    opacity: 0.8,
  },
  infoBar: {
    marginTop: 20,
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoText: {
    color: '#8E9BB3',
    fontSize: 13,
  },
  infoValue: {
    color: '#00E5FF',
    fontSize: 13,
    fontWeight: '700',
  },

  /* ── ECG Card ─────────────────── */
  ecgHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  gain: {
    color: '#8E9BB3',
    fontSize: 12,
    opacity: 0.7,
  },
  deviceStatusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
    borderTopWidth: 1,
    paddingTop: 12,
  },
  statusDotRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  deviceName: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  connBadge: {
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  connBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },

  /* ── Fall Banner ──────────────── */
  fallBanner: {
    backgroundColor: '#FF3366',
    borderRadius: 16,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 6,
  },
  fallIcon: {
    marginRight: 16,
  },
  fallTextCol: {
    flex: 1,
  },
  fallTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 4,
  },
  fallSubtitle: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 13,
    lineHeight: 18,
  },

  /* ── Mini Metric Cards ────────── */
  metricsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  miniCard: {
    flex: 1,
    padding: 16,
    alignItems: 'flex-start',
  },
  miniEmoji: {
    fontSize: 24,
    marginBottom: 8,
  },
  miniLabel: {
    color: '#8E9BB3',
    fontSize: 12,
    marginBottom: 4,
  },
  miniValue: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '800',
    marginBottom: 10,
  },
  miniBar: {
    width: '100%',
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  miniBarFill: {
    height: '100%',
    borderRadius: 2,
  },

  /* ── Tablet Responsive ────────── */
  tabletGrid: {
    flexDirection: 'row',
    gap: 20,
  },
  tabletCol: {
    flex: 1,
  },
  tabletMetricsRow: {
    flexDirection: 'row',
    gap: 14,
  },
  tabletMiniCard: {
    flex: 1,
  },
  mobileLayout: {
    width: '100%',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    paddingHorizontal: 20,
  },
  emptyEmoji: {
    fontSize: 60,
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 10,
  },
  emptySubtitle: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  emptyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  emptyButtonText: {
    fontSize: 15,
    fontWeight: '700',
  },
});