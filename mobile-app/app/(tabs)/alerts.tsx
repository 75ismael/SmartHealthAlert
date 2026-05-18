import React from 'react';
import { StyleSheet, View, Text, FlatList, TouchableOpacity } from 'react-native';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { ThemedText } from '@/components/themed-text';

const ALERTS_DATA = [
  { id: '1', type: 'FALL', title: 'Chute Détectée', time: '10:45', date: 'Aujourd\'hui', severity: 'CRITICAL', status: 'Non résolu' },
  { id: '2', type: 'LOW_HR', title: 'Rythme Cardiaque Faible', time: '08:20', date: 'Aujourd\'hui', severity: 'WARNING', status: 'Résolu' },
  { id: '3', type: 'HIGH_HR', title: 'Rythme Cardiaque Élevé', time: '22:15', date: 'Hier', severity: 'WARNING', status: 'Résolu' },
  { id: '4', type: 'LOW_SPO2', title: 'SpO2 Faible (88%)', time: '15:30', date: '10 Mai', severity: 'CRITICAL', status: 'Résolu' },
];

const SEVERITY_COLORS = {
  CRITICAL: '#FF3B30',
  WARNING: '#FF9500',
  INFO: '#007AFF',
};

export default function AlertsScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];

  const renderItem = ({ item }: { item: typeof ALERTS_DATA[0] }) => (
    <TouchableOpacity style={[styles.alertItem, { backgroundColor: colorScheme === 'dark' ? '#1C1C1E' : 'white' }]}>
      <View style={[styles.severityBar, { backgroundColor: SEVERITY_COLORS[item.severity as keyof typeof SEVERITY_COLORS] }]} />
      <View style={styles.alertMain}>
        <View style={styles.alertHeader}>
          <Text style={[styles.alertTitle, { color: theme.text }]}>{item.title}</Text>
          <Text style={styles.alertDate}>{item.date}, {item.time}</Text>
        </View>
        <View style={styles.alertFooter}>
          <View style={[styles.statusBadge, { backgroundColor: item.status === 'Résolu' ? '#34C75920' : '#FF3B3020' }]}>
            <Text style={[styles.statusText, { color: item.status === 'Résolu' ? '#34C759' : '#FF3B30' }]}>{item.status}</Text>
          </View>
          <TouchableOpacity>
            <Text style={styles.actionText}>Détails</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <ThemedText type="title">Historique des Alertes</ThemedText>
        <TouchableOpacity style={styles.filterButton}>
          <IconSymbol name="activity" size={18} color="#007AFF" />
          <Text style={styles.filterText}>Filtrer</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={ALERTS_DATA}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007AFF10',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  filterText: {
    marginLeft: 6,
    color: '#007AFF',
    fontWeight: '600',
    fontSize: 14,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  alertItem: {
    flexDirection: 'row',
    borderRadius: 16,
    marginBottom: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 1,
  },
  severityBar: {
    width: 6,
  },
  alertMain: {
    flex: 1,
    padding: 16,
  },
  alertHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
    marginRight: 10,
  },
  alertDate: {
    fontSize: 12,
    color: '#8E8E93',
  },
  alertFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  actionText: {
    color: '#007AFF',
    fontWeight: '600',
    fontSize: 14,
  },
});
