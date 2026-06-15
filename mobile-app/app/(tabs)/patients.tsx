import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Alert,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { patients } from '../../data/patients';
import { GlassCard } from '@/components/ui/GlassCard';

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

  const [patientList, setPatientList] = React.useState<any[]>([]);

  /* ── load patients from AsyncStorage on focus ── */
  useFocusEffect(
    React.useCallback(() => {
      const loadPatients = async () => {
        const savedPatients = await AsyncStorage.getItem('patients');

        if (savedPatients) {
          const parsedPatients = JSON.parse(savedPatients);

          patients.length = 0;
          patients.push(...parsedPatients);

          setPatientList(parsedPatients);
        }
      };

      loadPatients();
    }, []),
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
            const index = patients.findIndex((p) => p.id === patientId);

            if (index !== -1) {
              patients.splice(index, 1);

              await AsyncStorage.setItem(
                'patients',
                JSON.stringify(patients),
              );
            }

            setPatientList([...patients]);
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
          <Text style={styles.patientName} numberOfLines={1}>
            {item.firstname_pat} {item.lastname_pat}
          </Text>
          {/* blood‑type badge */}
          <View style={[styles.bloodBadge, { backgroundColor: bloodColor }]}>
            <Text style={styles.bloodText}>{item.blood_type}</Text>
          </View>
        </View>

        {/* ── birth date ── */}
        <Text style={styles.infoLabel}>
          🎂  Naissance : <Text style={styles.infoValue}>{item.date_of_birth}</Text>
        </Text>

        {/* ── thresholds ── */}
        <Text style={styles.infoLabel}>
          ❤️  BPM : <Text style={styles.infoValue}>
            {item.threshold_config.min_heart_rate} – {item.threshold_config.max_heart_rate}
          </Text>
        </Text>
        <Text style={styles.infoLabel}>
          🫁  SpO2 min : <Text style={styles.infoValue}>{item.threshold_config.min_spo2}</Text>
        </Text>

        {/* ── device status ── */}
        <View style={styles.deviceRow}>
          <View
            style={[
              styles.deviceDot,
              { backgroundColor: hasDevice ? '#00E676' : '#FF3366' },
            ]}
          />
          <Text style={styles.deviceText}>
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
      <Text style={styles.emptyIcon}>🩺</Text>
      <Text style={styles.emptyTitle}>Aucun patient</Text>
      <Text style={styles.emptySubtitle}>
        Ajoutez votre premier patient pour commencer.
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* ── header ── */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>👥 Mes Patients</Text>
        <Text style={styles.headerSubtitle}>
          {patientList.length} patient{patientList.length !== 1 ? 's' : ''} enregistré{patientList.length !== 1 ? 's' : ''}
        </Text>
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