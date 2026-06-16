import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Alert,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCustomTheme } from '@/context/ThemeContext';
import { useFocusEffect, useRouter } from 'expo-router';
import { GlassCard } from '@/components/ui/GlassCard';
import { useHealth } from '@/context/HealthContext';
import { api } from '@/services/api';
import { Ionicons } from '@expo/vector-icons';

/* ────────────────── blood‑type palette ───────────────────────────── */
const BLOOD_COLORS: Record<string, string> = {
  'A+':  '#FF6B6B',
  'A-':  '#FF8787',
  'B+':  '#845EF7',
  'B-':  '#9775FA',
  'AB+': '#FF922B',
  'AB-': '#FFA94D',
  'O+':  '#20C997',
  'O-':  '#38D9A9',
};

/* ──────────────────────── component ──────────────────────────────── */
export default function PatientsScreen() {
  const router = useRouter();
  const { theme, accentColor } = useCustomTheme();

  const { token, refreshData } = useHealth();
  const [patientList, setPatientList] = React.useState<any[]>([]);

  /* ── load patients from API on focus ── */
  useFocusEffect(
    React.useCallback(() => {
      const loadPatients = async () => {
        if (!token) return;
        const pts = await api.getPatients(token);
        setPatientList(pts);
      };

      loadPatients();
    }, [token]),
  );

  /* ── delete handler ── */
  const deletePatient = (patientId: string) => {
    Alert.alert(
      'Supprimer le patient',
      'Êtes‑vous sûr de vouloir supprimer ce patient ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            await api.deletePatient(token, patientId);
            if (refreshData) {
              await refreshData(token);
            }
            setPatientList(prev => prev.filter(p => p.id !== patientId));
          },
        },
      ],
    );
  };

  /* ── render a single patient card ── */
  const renderItem = ({ item }: { item: any }) => {
    const bloodColor = BLOOD_COLORS[item.blood_type] ?? '#8E9BB3';
    const hasDevice = !!item.device_mac;

    return (
      <GlassCard style={styles.card}>
        {/* ── top : name ── */}
        <View style={styles.topRow}>
          <Text style={[styles.patientName, { color: theme.text }]} numberOfLines={1}>
            {item.firstname_pat} {item.lastname_pat}
          </Text>
          {/* blood‑type badge */}
          <View style={[styles.bloodBadge, { backgroundColor: bloodColor }]}>
            <Text style={styles.bloodText}>{item.blood_type}</Text>
          </View>
        </View>

        {/* ── birth date ── */}
        <Text style={[styles.infoLabel, { color: theme.subtext }]}>
          <Ionicons name="calendar-outline" size={13} color={theme.subtext} />  Naissance : <Text style={[styles.infoValue, { color: theme.text }]}>{item.date_of_birth}</Text>
        </Text>

        {/* ── thresholds ── */}
        <Text style={[styles.infoLabel, { color: theme.subtext }]}>
          <Ionicons name="heart-outline" size={13} color={theme.subtext} />  BPM : <Text style={[styles.infoValue, { color: theme.text }]}>
            {item.threshold_config.min_heart_rate} – {item.threshold_config.max_heart_rate}
          </Text>
        </Text>
        <Text style={[styles.infoLabel, { color: theme.subtext }]}>
          <Ionicons name="water-outline" size={13} color={theme.subtext} />  SpO2 min : <Text style={[styles.infoValue, { color: theme.text }]}>{item.threshold_config.min_spo2}</Text>
        </Text>

        {/* ── device status ── */}
        <View style={styles.deviceRow}>
          <View
            style={[
              styles.deviceDot,
              { backgroundColor: hasDevice ? '#00E676' : '#FF3366' },
            ]}
          />
          <Text style={[styles.deviceText, { color: theme.subtext }]}>
            {hasDevice ? `Connecté · ${item.device_mac}` : 'Non lié'}
          </Text>
        </View>

        {/* ── delete button ── */}
        <TouchableOpacity
          style={styles.deleteButton}
          activeOpacity={0.75}
          onPress={() => deletePatient(item.id)}
        >
          <Text style={styles.deleteButtonText}>Supprimer</Text>
        </TouchableOpacity>
      </GlassCard>
    );
  };

  /* ── empty state ── */
  const EmptyState = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="person-add-outline" size={60} color={theme.subtext} style={{ marginBottom: 20 }} />
      <Text style={[styles.emptyTitle, { color: theme.text }]}>Aucun patient</Text>
      <Text style={[styles.emptySubtitle, { color: theme.subtext }]}>
        Ajoutez votre premier patient pour commencer le suivi médical.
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
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]} edges={['top']}>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} />

      {/* ── header ── */}
      <View style={[styles.header, styles.headerRow]}>
        <View>
          <View style={styles.headerTitleRow}>
            <Ionicons name="people-outline" size={26} color={theme.text} />
            <Text style={[styles.headerTitle, { color: theme.text }]}>Mes Patients</Text>
          </View>
          <Text style={[styles.headerSubtitle, { color: theme.subtext }]}>
            {patientList.length} patient{patientList.length !== 1 ? 's' : ''} enregistré{patientList.length !== 1 ? 's' : ''}
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: accentColor + '22', borderColor: accentColor }]}
          onPress={() => router.navigate('/add-patient')}
          activeOpacity={0.8}
        >
          <Ionicons name="add" size={22} color={accentColor} />
        </TouchableOpacity>
      </View>

      {/* ── list ── */}
      <FlatList
        data={patientList}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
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
  },

  /* header */
  header: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 20,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  headerTitle: {
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
    marginBottom: 18,
  },

  /* top row */
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  patientName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
    flex: 1,
    marginRight: 12,
  },

  /* blood badge */
  bloodBadge: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
  },
  bloodText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.6,
  },

  /* info rows */
  infoLabel: {
    fontSize: 14,
    color: '#8E9BB3',
    marginBottom: 6,
  },
  infoValue: {
    color: '#FFFFFF',
    fontWeight: '600',
  },

  /* device row */
  deviceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 4,
  },
  deviceDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  deviceText: {
    fontSize: 13,
    color: '#8E9BB3',
  },

  /* delete button */
  deleteButton: {
    backgroundColor: 'rgba(255, 51, 102, 0.15)',
    paddingVertical: 14,
    borderRadius: 16,
    marginTop: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 51, 102, 0.3)',
  },
  deleteButtonText: {
    color: '#FF3366',
    textAlign: 'center',
    fontWeight: '700',
    fontSize: 15,
    letterSpacing: 0.3,
  },

  /* empty state */
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    paddingHorizontal: 20,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 10,
  },
  emptySubtitle: {
    fontSize: 14,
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