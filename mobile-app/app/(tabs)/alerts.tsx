import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { GlassCard } from '@/components/ui/GlassCard';
import { useHealth } from '@/context/HealthContext';
import { useCustomTheme } from '@/context/ThemeContext';

/* ──────────────────────────── mock data ──────────────────────────── */
const ALERTS_DATA = [
  {
    id: '1',
    type: 'FALL',
    title: 'Chute Détectée',
    time: '10:45',
    date: "Aujourd'hui",
    severity: 'CRITICAL',
    status: 'LEVEE',
  },
  {
    id: '2',
    type: 'LOW_HR',
    title: 'Rythme Cardiaque Faible',
    time: '08:20',
    date: "Aujourd'hui",
    severity: 'WARNING',
    status: 'TRAITEE',
  },
  {
    id: '3',
    type: 'HIGH_HR',
    title: 'Rythme Cardiaque Élevé',
    time: '22:15',
    date: 'Hier',
    severity: 'WARNING',
    status: 'TRAITEE',
  },
  {
    id: '4',
    type: 'LOW_SPO2',
    title: 'SpO2 Faible (88%)',
    time: '15:30',
    date: '10 Mai',
    severity: 'CRITICAL',
    status: 'IGNOREE',
  },
  {
    id: '5',
    type: 'TEMP_HIGH',
    title: 'Température Élevée',
    time: '13:10',
    date: '09 Mai',
    severity: 'INFO',
    status: 'TRAITEE',
  },
];

/* ──────────────────────── severity palette ────────────────────────── */
const SEVERITY_CONFIG: Record<string, { bg: string; label: string }> = {
  CRITICAL: { bg: '#FF3366', label: 'Critique' },
  WARNING:  { bg: '#FFB020', label: 'Attention' },
  INFO:     { bg: '#00E5FF', label: 'Info' },
};

/* ──────────────────────── status palette ──────────────────────────── */
const STATUS_CONFIG: Record<string, { bg: string; text: string }> = {
  LEVEE:   { bg: 'rgba(255, 51, 102, 0.15)', text: '#FF3366' },
  TRAITEE: { bg: 'rgba(0, 230, 118, 0.15)',  text: '#00E676' },
  IGNOREE: { bg: 'rgba(142, 155, 179, 0.15)', text: '#8E9BB3' },
};

/* ──────────────────────── component ──────────────────────────────── */
export default function AlertsScreen() {
  const { alerts } = useHealth();
  const { theme } = useCustomTheme();
  
  const displayAlerts = alerts && alerts.length > 0 
    ? alerts.map((a: any) => ({
        id: String(a.id),
        type: a.type,
        title: a.title || a.type,
        time: new Date(a.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        date: new Date(a.created_at).toLocaleDateString(),
        severity: a.severity || 'WARNING',
        status: a.status || 'NON_TRAITEE'
      }))
    : ALERTS_DATA;

  const renderItem = ({ item }: { item: any }) => {
    const severity = SEVERITY_CONFIG[item.severity] ?? SEVERITY_CONFIG.INFO;
    const status   = STATUS_CONFIG[item.status]     ?? STATUS_CONFIG.IGNOREE;

    return (
      <GlassCard style={styles.card}>
        <View style={styles.topRow}>
          <View style={[styles.severityBadge, { backgroundColor: severity.bg }]}>
            <Text style={styles.severityText}>{severity.label}</Text>
          </View>
          <Text style={[styles.timestamp, { color: theme.subtext }]}>
            {item.date}, {item.time}
          </Text>
        </View>

        <Text style={[styles.alertTitle, { color: theme.text }]}>{item.title}</Text>

        <Text style={[styles.alertType, { color: theme.subtext }]}>{item.type.replace(/_/g, ' ')}</Text>

        <View style={styles.bottomRow}>
          <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
            <Text style={[styles.statusText, { color: status.text }]}>
              {item.status}
            </Text>
          </View>
          <TouchableOpacity activeOpacity={0.7}>
            <Text style={[styles.detailLink, { color: theme.accentColor }]}>Voir détails →</Text>
          </TouchableOpacity>
        </View>
      </GlassCard>
    );
  };

  const EmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>🔔</Text>
      <Text style={[styles.emptyTitle, { color: theme.text }]}>Aucune alerte</Text>
      <Text style={[styles.emptySubtitle, { color: theme.subtext }]}>
        Tout semble normal pour le moment.
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} />
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>🚨 Alertes</Text>
        <Text style={[styles.headerSubtitle, { color: theme.subtext }]}>Notifications critiques</Text>
      </View>

      <FlatList
        data={displayAlerts}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={<EmptyState />}
      />
    </SafeAreaView>
  );
}

/* ──────────────────────────── styles ─────────────────────────────── */
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0A0E17',
  },

  /* header */
  header: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 20,
  },
  headerTitle: {
    fontSize: 30,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#8E9BB3',
    marginTop: 4,
  },

  /* list */
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 120,
  },

  /* card */
  card: {
    marginBottom: 16,
  },

  /* top row */
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  severityBadge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  severityText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFFFFF',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  timestamp: {
    fontSize: 12,
    color: '#8E9BB3',
  },

  /* body */
  alertTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  alertType: {
    fontSize: 13,
    fontWeight: '600',
    color: '#8E9BB3',
    marginBottom: 16,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },

  /* bottom row */
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusBadge: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  detailLink: {
    fontSize: 13,
    fontWeight: '600',
    color: '#00E5FF',
  },

  /* empty state */
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 100,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#8E9BB3',
  },
});
