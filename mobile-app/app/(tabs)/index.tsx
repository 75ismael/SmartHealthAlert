import React from 'react';
import { View, Text, StyleSheet, Image, useWindowDimensions, ScrollView } from "react-native";
import { useHealth } from "@/context/HealthContext";
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HomeScreen() {
  const { metrics, device, isLoading } = useHealth();
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  // Retrieve the latest metric from the HealthContext
  const latestMetric = metrics && metrics.length > 0 ? metrics[metrics.length - 1] : null;
  const bpm = latestMetric?.heart_rate ?? latestMetric?.bpm ?? 78;
  const spo2 = latestMetric?.spo2 ?? 98;
  const temperature = latestMetric?.temperature ?? 36.6;
  const isNormal = bpm >= 60 && bpm <= 100;

  const deviceName = device?.name ?? "CardioSense 2.0";
  const isDeviceConnected = device?.status === "CONNECTED" || device?.is_active || true;

  const renderHeartRateCard = () => (
    <View style={styles.card}>
      <Text style={styles.cardLabel}>❤️ Fréquence cardiaque</Text>

      <View style={styles.heartRow}>
        <View>
          <Text style={styles.bpm}>
            {bpm} <Text style={styles.bpmUnit}>BPM</Text>
          </Text>
          <Text style={[styles.statusTag, { color: isNormal ? "#34C759" : "#FF3B30" }]}>
            {isNormal ? "Normal ●" : "Anomalie ●"}
          </Text>
          <Text style={styles.restingText}>Mesure en temps réel</Text>
        </View>

        <View style={[styles.circle, { borderColor: isNormal ? "#3D8C84" : "#FF3B30" }]}>
          <Text style={styles.bigHeart}>❤️</Text>
        </View>
      </View>

      <View style={styles.infoBar}>
        <Text style={styles.infoText}>ⓘ Plage de référence normale</Text>
        <Text style={styles.infoValue}>60–100 BPM</Text>
      </View>
    </View>
  );

  const renderECGCard = () => (
    <View style={styles.card}>
      <View style={styles.ecgHeader}>
        <Text style={styles.cardLabel}>〰️ ECG en temps réel</Text>
        <Text style={styles.gain}>Gain: 10mm/mV</Text>
      </View>

      <Image
        source={require("../../assets/images/ecg.png")}
        style={styles.ecgImage}
        resizeMode="contain"
      />

      <View style={styles.deviceStatusRow}>
        <View style={styles.statusDotRow}>
          <View style={[styles.statusDot, { backgroundColor: isDeviceConnected ? "#34C759" : "#FF3B30" }]} />
          <Text style={styles.deviceStatusText}>{deviceName}</Text>
        </View>
        <Text style={styles.deviceConnectedLabel}>
          {isDeviceConnected ? "Connecté" : "Déconnecté"}
        </Text>
      </View>
    </View>
  );

  const renderAdditionalMetrics = () => (
    <View style={isTablet ? styles.tabletMetricsRow : styles.metricsContainer}>
      <View style={[styles.metricMiniCard, isTablet && styles.tabletMetricMiniCard]}>
        <Text style={styles.metricEmoji}>🩸</Text>
        <View>
          <Text style={styles.metricMiniLabel}>Oxygène (SpO2)</Text>
          <Text style={styles.metricMiniValue}>{spo2}%</Text>
        </View>
      </View>

      <View style={[styles.metricMiniCard, isTablet && styles.tabletMetricMiniCard]}>
        <Text style={styles.metricEmoji}>🌡️</Text>
        <View>
          <Text style={styles.metricMiniLabel}>Température</Text>
          <Text style={styles.metricMiniValue}>{temperature}°C</Text>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeContainer} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.container, isTablet && styles.tabletWidthLimit]}>
          <View style={styles.header}>
            <Text style={styles.title}>Monitoring cardiaque</Text>
            <Text style={styles.subtitle}>Vue d’ensemble de votre santé</Text>
          </View>

          {isTablet ? (
            <View style={styles.tabletGrid}>
              <View style={styles.tabletGridColumn}>
                {renderHeartRateCard()}
              </View>
              <View style={styles.tabletGridColumn}>
                {renderECGCard()}
                {renderAdditionalMetrics()}
              </View>
            </View>
          ) : (
            <View style={styles.mobileLayout}>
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

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: "#080F1D",
  },
  scrollContent: {
    flexGrow: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 100,
    width: '100%',
  },
  tabletWidthLimit: {
    maxWidth: 1000,
    alignSelf: 'center',
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  subtitle: {
    fontSize: 17,
    color: "#8E9BB3",
    marginTop: 6,
  },
  card: {
    backgroundColor: "#121C30",
    borderRadius: 24,
    padding: 22,
    marginBottom: 20,
    borderWidth: 1.5,
    borderColor: "#1F2E4C",
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 4,
  },
  cardLabel: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 16,
  },
  heartRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  bpm: {
    fontSize: 58,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  bpmUnit: {
    fontSize: 22,
    fontWeight: "500",
    color: '#8E9BB3',
  },
  statusTag: {
    fontSize: 18,
    fontWeight: "700",
    marginTop: 6,
  },
  restingText: {
    fontSize: 14,
    color: "#8E9BB3",
    marginTop: 6,
  },
  circle: {
    width: 125,
    height: 125,
    borderRadius: 62.5,
    borderWidth: 8,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#0D1525",
  },
  bigHeart: {
    fontSize: 48,
  },
  infoBar: {
    marginTop: 22,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "#1F2E4C",
    padding: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: '#0D1525',
  },
  infoText: {
    color: "#FFFFFF",
    fontSize: 13,
  },
  infoValue: {
    color: "#3D8C84",
    fontSize: 13,
    fontWeight: "700",
  },
  ecgHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  gain: {
    color: "#8E9BB3",
    fontSize: 13,
  },
  ecgImage: {
    width: "100%",
    height: 140,
    marginTop: 10,
    tintColor: '#3D8C84', // Make ECG green-teal matching brand colors!
  },
  deviceStatusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#1F2E4C',
    paddingTop: 12,
  },
  statusDotRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  deviceStatusText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  deviceConnectedLabel: {
    color: '#8E9BB3',
    fontSize: 13,
  },
  metricsContainer: {
    gap: 12,
  },
  metricMiniCard: {
    backgroundColor: "#121C30",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1.5,
    borderColor: "#1F2E4C",
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  metricEmoji: {
    fontSize: 28,
  },
  metricMiniLabel: {
    color: '#8E9BB3',
    fontSize: 13,
  },
  metricMiniValue: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
    marginTop: 2,
  },
  // Tablet Responsive Styles
  tabletGrid: {
    flexDirection: 'row',
    gap: 20,
  },
  tabletGridColumn: {
    flex: 1,
  },
  tabletMetricsRow: {
    flexDirection: 'row',
    gap: 15,
    marginBottom: 20,
  },
  tabletMetricMiniCard: {
    flex: 1,
  },
  mobileLayout: {
    width: '100%',
  },
});