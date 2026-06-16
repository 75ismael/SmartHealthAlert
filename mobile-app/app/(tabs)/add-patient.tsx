import { useRouter } from 'expo-router';
import { patients } from '../../data/patients';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
  StyleSheet,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { GlassCard } from '@/components/ui/GlassCard';
import { useCustomTheme } from '@/context/ThemeContext';
import { useHealth } from '@/context/HealthContext';
import { api } from '@/services/api';

/* ── blood types ─────────────────────────────────────────────── */
const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const BLOOD_COLORS: Record<string, string> = {
  'A+': '#FF6B6B', 'A-': '#FF8787',
  'B+': '#845EF7', 'B-': '#9775FA',
  'AB+': '#FF922B', 'AB-': '#FFA94D',
  'O+': '#20C997', 'O-': '#38D9A9',
};

/* ── reusable styled input ───────────────────────────────────── */
function StyledInput({
  icon,
  placeholder,
  value,
  onChangeText,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
  theme,
}: {
  icon: string;
  placeholder: string;
  value: string;
  onChangeText: (t: string) => void;
  keyboardType?: any;
  autoCapitalize?: any;
  theme: any;
}) {
  return (
    <View style={[styles.inputContainer, { backgroundColor: theme.isDark ? 'rgba(255,255,255,0.05)' : '#FFFFFF', borderColor: theme.isDark ? theme.border : 'rgba(0,0,0,0.12)' }]}>
      <Ionicons
        name={icon as any}
        size={18}
        color={theme.subtext}
        style={styles.inputIcon}
      />
      <TextInput
        style={[styles.input, { color: theme.text }]}
        placeholder={placeholder}
        placeholderTextColor={theme.isDark ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.45)'}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
      />
    </View>
  );
}

/* ── main component ──────────────────────────────────────────── */
export default function AddPatientScreen() {
  const { theme, accentColor } = useCustomTheme();
  const isAccentLight = ['#00E5FF', '#00E676', '#FF9500'].includes(accentColor);
  const btnContentColor = isAccentLight ? '#0A0E17' : '#FFFFFF';

  const [firstname, setFirstname]       = useState('');
  const [lastname, setLastname]         = useState('');
  const [birthDate, setBirthDate]       = useState('');
  const [bloodType, setBloodType]       = useState('');
  const [macAddress, setMacAddress]     = useState('');
  const [minHeartRate, setMinHeartRate] = useState('');
  const [maxHeartRate, setMaxHeartRate] = useState('');
  const [minSpo2, setMinSpo2]           = useState('');
  const router = useRouter();
  const { token, refreshData } = useHealth();

  const handleCreatePatient = async () => {
    if (!firstname || !lastname || !birthDate || !bloodType || !macAddress || !minHeartRate || !maxHeartRate || !minSpo2) {
      Alert.alert('Champs manquants', 'Veuillez remplir tous les champs.');
      return;
    }

    const patientData = {
      firstname_pat: firstname,
      lastname_pat: lastname,
      date_of_birth: birthDate,
      blood_type: bloodType,
      mac_address_assigned: macAddress,
      threshold_config: {
        min_heart_rate: Number(minHeartRate),
        max_heart_rate: Number(maxHeartRate),
        min_spo2: Number(minSpo2),
      },
    };

    try {
      await api.createPatient(token, patientData);
      if (refreshData) {
        await refreshData(token);
      }
      Alert.alert('Patient créé ✅', `${firstname} ${lastname} a été enregistré.`, [
        { text: 'OK', onPress: () => router.push('/(tabs)/patients') },
      ]);
      // Reset form
      setFirstname(''); setLastname(''); setBirthDate(''); setBloodType('');
      setMacAddress(''); setMinHeartRate(''); setMaxHeartRate(''); setMinSpo2('');
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de créer le patient. (Doublon ou serveur indisponible)');
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]} edges={['top']}>
      <StatusBar barStyle={theme.isDark ? "light-content" : "dark-content"} />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* ── Header ── */}
          <View style={styles.header}>
            <View style={[styles.headerIcon, { backgroundColor: accentColor + '1A', borderColor: accentColor + '40' }]}>
              <Ionicons name="person-add" size={28} color={accentColor} />
            </View>
            <Text style={[styles.title, { color: theme.text }]}>Nouveau patient</Text>
            <Text style={[styles.subtitle, { color: theme.subtext }]}>Enregistrement et configuration</Text>
          </View>

          {/* ── Identity card ── */}
          <GlassCard style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="id-card-outline" size={18} color={accentColor} />
              <Text style={[styles.sectionTitle, { color: theme.text }]}>Identité</Text>
            </View>

            <StyledInput
              theme={theme}
              icon="person-outline"
              placeholder="Prénom"
              value={firstname}
              onChangeText={setFirstname}
            />
            <StyledInput
              theme={theme}
              icon="person-outline"
              placeholder="Nom de famille"
              value={lastname}
              onChangeText={setLastname}
            />
            <StyledInput
              theme={theme}
              icon="calendar-outline"
              placeholder="Date de naissance (YYYY-MM-DD)"
              value={birthDate}
              onChangeText={setBirthDate}
            />

            {/* Blood type selector */}
            <Text style={[styles.pickerLabel, { color: theme.subtext }]}>Groupe sanguin</Text>
            <View style={styles.bloodGrid}>
              {BLOOD_TYPES.map((bt) => (
                <TouchableOpacity
                  key={bt}
                  style={[
                    styles.bloodChip,
                    { borderColor: theme.isDark ? theme.border : 'rgba(0,0,0,0.12)', backgroundColor: theme.isDark ? 'rgba(255,255,255,0.04)' : '#FFFFFF' },
                    bloodType === bt && {
                      backgroundColor: BLOOD_COLORS[bt],
                      borderColor: BLOOD_COLORS[bt],
                    },
                  ]}
                  onPress={() => setBloodType(bt)}
                  activeOpacity={0.75}
                >
                  <Text
                    style={[
                      styles.bloodChipText,
                      { color: theme.subtext },
                      bloodType === bt && { color: '#fff' },
                    ]}
                  >
                    {bt}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </GlassCard>

          {/* ── Device card ── */}
          <GlassCard style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="hardware-chip-outline" size={18} color={accentColor} />
              <Text style={[styles.sectionTitle, { color: theme.text }]}>Bracelet ESP32</Text>
            </View>

            <StyledInput
              theme={theme}
              icon="wifi-outline"
              placeholder="Adresse MAC (ex: AA:BB:CC:DD:EE:FF)"
              value={macAddress}
              onChangeText={setMacAddress}
              autoCapitalize="characters"
            />
            <Text style={[styles.hint, { color: theme.subtext }]}>
              ℹ️ Trouvez l'adresse MAC sur l'étiquette du bracelet.
            </Text>
          </GlassCard>

          {/* ── Thresholds card ── */}
          <GlassCard style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="pulse-outline" size={18} color="#FF3366" />
              <Text style={[styles.sectionTitle, { color: theme.text }]}>Seuils physiologiques</Text>
            </View>

            <View style={styles.thresholdRow}>
              <View style={styles.thresholdCol}>
                <Text style={[styles.thresholdLabel, { color: theme.subtext }]}>❤️ BPM min</Text>
                <StyledInput
                  theme={theme}
                  icon="arrow-down-circle-outline"
                  placeholder="50"
                  value={minHeartRate}
                  onChangeText={setMinHeartRate}
                  keyboardType="numeric"
                />
              </View>
              <View style={styles.thresholdSpacer} />
              <View style={styles.thresholdCol}>
                <Text style={[styles.thresholdLabel, { color: theme.subtext }]}>❤️ BPM max</Text>
                <StyledInput
                  theme={theme}
                  icon="arrow-up-circle-outline"
                  placeholder="120"
                  value={maxHeartRate}
                  onChangeText={setMaxHeartRate}
                  keyboardType="numeric"
                />
              </View>
            </View>

            <Text style={[styles.thresholdLabel, { color: theme.subtext }]}>🩸 SpO2 minimum (%)</Text>
            <StyledInput
              theme={theme}
              icon="water-outline"
              placeholder="92"
              value={minSpo2}
              onChangeText={setMinSpo2}
              keyboardType="numeric"
            />
          </GlassCard>

          {/* ── CTA ── */}
          <TouchableOpacity
            style={[styles.createButton, { backgroundColor: accentColor, shadowColor: accentColor }]}
            onPress={handleCreatePatient}
            activeOpacity={0.85}
          >
            <Ionicons name="checkmark-circle" size={20} color={btnContentColor} style={{ marginRight: 8 }} />
            <Text style={[styles.createButtonText, { color: btnContentColor }]}>Créer le patient</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/* ── Styles ────────────────────────────────────────────────────── */
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 120,
  },

  /* header */
  header: {
    alignItems: 'center',
    marginBottom: 28,
  },
  headerIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 14,
    marginTop: 4,
  },

  /* section */
  section: {
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.2,
  },

  /* inputs */
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 14,
    height: 50,
    paddingHorizontal: 14,
    marginBottom: 10,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 15,
  },

  /* blood type grid */
  pickerLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 10,
    marginTop: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  bloodGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  bloodChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  bloodChipText: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.4,
  },

  /* hint */
  hint: {
    fontSize: 12,
    marginTop: 4,
    lineHeight: 18,
  },

  /* thresholds */
  thresholdRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  thresholdCol: {
    flex: 1,
  },
  thresholdSpacer: {
    width: 12,
  },
  thresholdLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
    marginTop: 8,
    letterSpacing: 0.2,
  },

  /* create button */
  createButton: {
    flexDirection: 'row',
    height: 56,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  createButtonText: {
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
});