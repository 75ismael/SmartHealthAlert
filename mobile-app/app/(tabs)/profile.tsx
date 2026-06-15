import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  Switch,
  TouchableOpacity,
  Alert,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { GlassCard } from '@/components/ui/GlassCard';
import { useHealth } from '@/context/HealthContext';
import { useCustomTheme } from '@/context/ThemeContext';

/* ── setting row ─────────────────────────────────────────────── */
function SettingRow({
  icon,
  iconColor,
  label,
  value,
  onPress,
  chevron = true,
  theme,
}: {
  icon: string;
  iconColor: string;
  label: string;
  value?: string;
  onPress?: () => void;
  chevron?: boolean;
  theme: any;
}) {
  return (
    <TouchableOpacity
      style={styles.settingRow}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
    >
      <View style={styles.settingLeft}>
        <View style={[styles.iconBox, { backgroundColor: iconColor + (theme.isDark ? '1A' : '26') }]}>
          <Ionicons name={icon as any} size={18} color={iconColor} />
        </View>
        <Text style={[styles.settingLabel, { color: theme.text }]}>{label}</Text>
      </View>
      <View style={styles.settingRight}>
        {value && <Text style={[styles.settingValue, { color: theme.subtext }]}>{value}</Text>}
        {chevron && (
          <Ionicons name="chevron-forward" size={16} color={theme.subtext} />
        )}
      </View>
    </TouchableOpacity>
  );
}

/* ── component ──────────────────────────────────────────────── */
export default function ProfileScreen() {
  const { user } = useHealth();
  const { theme, setAccentColor, toggleThemeMode } = useCustomTheme();
  const accentColor = theme.accentColor;
  
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [criticalOnly, setCriticalOnly] = useState(false);

  // Couleurs de thème disponibles
  const THEMES = [
    { name: 'Cyan', color: '#00E5FF' },
    { name: 'Rose', color: '#FF3366' },
    { name: 'Vert', color: '#00E676' },
    { name: 'Violet', color: '#AF52DE' },
    { name: 'Orange', color: '#FF9500' },
  ];

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]} edges={['top']}>
      <StatusBar barStyle={theme.isDark ? "light-content" : "dark-content"} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Page title ── */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.text }]}>Système</Text>
          <Text style={[styles.subtitle, { color: theme.subtext }]}>Configuration & paramètres</Text>
        </View>

        {/* ── User card ── */}
        <TouchableOpacity activeOpacity={0.8} onPress={() => router.push('/modal')}>
          <GlassCard style={styles.userCard}>
            <View style={styles.avatarWrapper}>
              <View style={[styles.avatar, { borderColor: accentColor + '4D', backgroundColor: accentColor + '1A' }]}>
                <Ionicons name="person" size={36} color={accentColor} />
              </View>
              <View style={styles.avatarOnlineDot} />
            </View>
            <Text style={[styles.userName, { color: theme.text }]}>{user?.username || 'Utilisateur Inconnu'}</Text>
            <Text style={[styles.userRole, { color: theme.subtext }]}>{user?.email || 'email@indisponible.fr'}</Text>

            <View style={[styles.editAccountBadge, { borderColor: accentColor + '33', backgroundColor: accentColor + '1A' }]}>
              <Text style={[styles.editAccountText, { color: accentColor }]}>Modifier mon compte</Text>
              <Ionicons name="chevron-forward" size={14} color={accentColor} />
            </View>
          </GlassCard>
        </TouchableOpacity>

        {/* ── Thème ── */}
        <Text style={[styles.sectionLabel, { color: theme.subtext }]}>PERSONNALISATION</Text>
        <GlassCard style={[styles.groupCard, { paddingVertical: 16, paddingHorizontal: 18 }]}>
          
          <View style={[styles.settingRow, { paddingHorizontal: 0, paddingTop: 0 }]}>
            <View style={styles.settingLeft}>
              <View style={[styles.iconBox, { backgroundColor: theme.isDark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.05)' }]}>
                <Ionicons name="moon" size={18} color={theme.text} />
              </View>
              <Text style={[styles.settingLabel, { color: theme.text }]}>Mode Sombre</Text>
            </View>
            <Switch
              value={theme.isDark}
              onValueChange={toggleThemeMode}
              trackColor={{ false: 'rgba(0,0,0,0.1)', true: 'rgba(0,230,118,0.5)' }}
              thumbColor={theme.isDark ? '#00E676' : '#FFFFFF'}
            />
          </View>
          
          <View style={styles.rowDivider} />

          <Text style={{ color: theme.text, fontSize: 15, fontWeight: '600', marginBottom: 12, marginTop: 16 }}>Couleur d'accentuation</Text>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            {THEMES.map((t) => (
              <TouchableOpacity
                key={t.name}
                onPress={() => setAccentColor(t.color)}
                style={[
                  styles.colorCircle,
                  { backgroundColor: t.color },
                  accentColor === t.color && [styles.colorCircleSelected, { borderColor: theme.text, shadowColor: theme.text }]
                ]}
              />
            ))}
          </View>
        </GlassCard>

        {/* ── Sécurité & seuils ── */}
        <Text style={[styles.sectionLabel, { color: theme.subtext }]}>SÉCURITÉ & SEUILS</Text>
        <GlassCard style={styles.groupCard}>
          <SettingRow
            theme={theme}
            icon="pulse"
            iconColor="#FF3366"
            label="Seuils d'alerte"
            value="Configuré"
            onPress={() =>
              Alert.alert(
                "Seuils d'alerte",
                "❤️ BPM min : 50\n❤️ BPM max : 120\n🩸 SpO2 min : 92%",
              )
            }
          />
          <View style={styles.rowDivider} />
          <SettingRow
            theme={theme}
            icon="call"
            iconColor="#007AFF"
            label="Contacts d'urgence"
            value="2 contacts"
            onPress={() =>
              Alert.alert(
                "Contacts d'urgence",
                "👤 Père : +33 6 00 00 00 00\n👤 Mère : +33 6 11 11 11 11",
              )
            }
          />
          <View style={styles.rowDivider} />
          <SettingRow
            theme={theme}
            icon="lock-closed"
            iconColor="#AF52DE"
            label="Authentification 2FA (TOTP)"
            value="Activée"
            onPress={() => Alert.alert('2FA', 'Authentification TOTP activée sur ce compte.')}
          />
        </GlassCard>

        {/* ── Appareils ── */}
        <Text style={[styles.sectionLabel, { color: theme.subtext }]}>APPAREILS</Text>
        <GlassCard style={styles.groupCard}>
          <SettingRow
            theme={theme}
            icon="watch"
            iconColor="#00E676"
            label="CardioSense 2.0"
            value="Connecté"
            onPress={() =>
              Alert.alert(
                'Bracelet ESP32',
                'État : Connecté ✅\nBatterie : 87%\nMAC : 84:F3:EB:11:22\nDernier signal : il y a 2s',
              )
            }
          />
          <View style={styles.rowDivider} />
          <SettingRow
            theme={theme}
            icon="speedometer"
            iconColor="#FF9500"
            label="Calibration MPU6050"
            value="OK"
            onPress={() =>
              Alert.alert('Calibration', 'Capteur de chute calibré avec succès ✅')
            }
          />
          <View style={styles.rowDivider} />
          <SettingRow
            theme={theme}
            icon="wifi"
            iconColor={accentColor}
            label="Signal Bluetooth"
            value="-62 dBm"
            onPress={() => Alert.alert('Signal', 'Qualité du signal : Excellent')}
          />
        </GlassCard>

        {/* ── Notifications ── */}
        <Text style={[styles.sectionLabel, { color: theme.subtext }]}>NOTIFICATIONS</Text>
        <GlassCard style={styles.groupCard}>
          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <View style={[styles.iconBox, { backgroundColor: 'rgba(175,82,222,0.15)' }]}>
                <Ionicons name="notifications" size={18} color="#AF52DE" />
              </View>
              <Text style={[styles.settingLabel, { color: theme.text }]}>Notifications Push</Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: 'rgba(255,255,255,0.1)', true: 'rgba(0,230,118,0.5)' }}
              thumbColor={notificationsEnabled ? '#00E676' : 'rgba(255,255,255,0.4)'}
            />
          </View>
          <View style={styles.rowDivider} />
          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <View style={[styles.iconBox, { backgroundColor: 'rgba(255,51,102,0.15)' }]}>
                <Ionicons name="alert-circle" size={18} color="#FF3366" />
              </View>
              <View>
                <Text style={[styles.settingLabel, { color: theme.text }]}>Alertes critiques seulement</Text>
                <Text style={[styles.settingHint, { color: theme.subtext }]}>Filtre les alertes INFO et WARNING</Text>
              </View>
            </View>
            <Switch
              value={criticalOnly}
              onValueChange={setCriticalOnly}
              trackColor={{ false: 'rgba(255,255,255,0.1)', true: 'rgba(255,51,102,0.5)' }}
              thumbColor={criticalOnly ? '#FF3366' : 'rgba(255,255,255,0.4)'}
            />
          </View>
        </GlassCard>

        {/* ── Mode démo ── */}
        <Text style={[styles.sectionLabel, { color: theme.subtext }]}>MODE DÉMONSTRATION</Text>
        <GlassCard style={styles.groupCard}>
          <TouchableOpacity
            style={styles.demoButton}
            activeOpacity={0.75}
            onPress={() =>
              Alert.alert('🚨 Simulation', 'Chute détectée — notification envoyée aux encadrants.')
            }
          >
            <Ionicons name="body" size={20} color="#FF3366" />
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={[styles.demoLabel, { color: theme.text }]}>Simuler une Chute</Text>
              <Text style={[styles.demoHint, { color: theme.subtext }]}>Envoie une alerte CRITICAL aux encadrants</Text>
            </View>
            <Ionicons name="play-circle" size={22} color="#FF3366" />
          </TouchableOpacity>

          <View style={styles.rowDivider} />

          <TouchableOpacity
            style={styles.demoButton}
            activeOpacity={0.75}
            onPress={() =>
              Alert.alert('📡 Flux simulé', 'Données physiologiques simulées activées.')
            }
          >
            <Ionicons name="pulse" size={20} color="#007AFF" />
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={[styles.demoLabel, { color: theme.text }]}>Simuler Flux de Données</Text>
              <Text style={[styles.demoHint, { color: theme.subtext }]}>BPM + SpO2 factices en temps réel</Text>
            </View>
            <Ionicons name="play-circle" size={22} color="#007AFF" />
          </TouchableOpacity>

          <View style={styles.rowDivider} />

          <TouchableOpacity
            style={styles.demoButton}
            activeOpacity={0.75}
            onPress={() =>
              Alert.alert('🔕 Perte de signal', 'Simulation watchdog — perte de signal ESP32.')
            }
          >
            <Ionicons name="wifi-outline" size={20} color="#FFB020" />
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={[styles.demoLabel, { color: theme.text }]}>Simuler Perte de Signal</Text>
              <Text style={[styles.demoHint, { color: theme.subtext }]}>Déclenche le watchdog de monitoring</Text>
            </View>
            <Ionicons name="play-circle" size={22} color="#FFB020" />
          </TouchableOpacity>
        </GlassCard>

        {/* ── Logout ── */}
        <TouchableOpacity
          style={styles.logoutButton}
          activeOpacity={0.8}
          onPress={() =>
            Alert.alert('Déconnexion', 'Souhaitez-vous vraiment vous déconnecter ?', [
              { text: 'Annuler', style: 'cancel' },
              { text: 'Déconnecter', style: 'destructive', onPress: () => router.replace('/login') },
            ])
          }
        >
          <Ionicons name="log-out-outline" size={20} color="#FF3366" />
          <Text style={styles.logoutText}>Se Déconnecter</Text>
        </TouchableOpacity>

        <Text style={[styles.version, { color: theme.subtext }]}>SmartHealthAlert v1.2.0 • Build 2026</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

/* ── Styles ─────────────────────────────────────────────────── */
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0A0E17',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 120,
  },

  /* header */
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    color: '#8E9BB3',
    marginTop: 4,
  },

  /* user card */
  userCard: {
    alignItems: 'center',
    marginBottom: 28,
    paddingVertical: 28,
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 28,
    backgroundColor: 'rgba(0, 229, 255, 0.1)',
    borderWidth: 1.5,
    borderColor: 'rgba(0, 229, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarOnlineDot: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#00E676',
    borderWidth: 2,
    borderColor: '#0A0E17',
  },
  userName: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.2,
  },
  userRole: {
    fontSize: 14,
    color: '#8E9BB3',
    marginTop: 4,
    marginBottom: 16,
  },
  editAccountBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0, 229, 255, 0.1)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(0, 229, 255, 0.2)',
  },
  editAccountText: {
    color: '#00E5FF',
    fontSize: 13,
    fontWeight: '700',
  },

  /* section label */
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#8E9BB3',
    letterSpacing: 1.2,
    marginBottom: 10,
    marginTop: 8,
    textTransform: 'uppercase',
  },

  /* group card */
  groupCard: {
    padding: 0,
    overflow: 'hidden',
    marginBottom: 20,
  },

  /* setting row */
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  settingLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  settingHint: {
    fontSize: 11,
    color: '#8E9BB3',
    marginTop: 2,
  },
  settingValue: {
    fontSize: 13,
    color: '#8E9BB3',
    fontWeight: '500',
  },
  rowDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.06)',
    marginHorizontal: 18,
  },

  /* demo button */
  demoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 16,
  },
  demoLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  demoHint: {
    fontSize: 11,
    color: '#8E9BB3',
    marginTop: 2,
  },

  /* logout */
  logoutButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(255,51,102,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,51,102,0.25)',
    borderRadius: 18,
    paddingVertical: 16,
    marginTop: 8,
    marginBottom: 20,
  },
  logoutText: {
    color: '#FF3366',
    fontWeight: '700',
    fontSize: 16,
  },

  /* version */
  version: {
    textAlign: 'center',
    color: '#8E9BB3',
    fontSize: 12,
    opacity: 0.6,
    marginBottom: 8,
  },
  /* color picker */
  colorCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorCircleSelected: {
    borderColor: '#FFFFFF',
    shadowColor: '#FFFFFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 5,
  },
});
