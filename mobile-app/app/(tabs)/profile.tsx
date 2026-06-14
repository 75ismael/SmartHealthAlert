import React, { useState } from 'react';
import { StyleSheet, View, Text, ScrollView, Switch, TouchableOpacity, Image } from 'react-native';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';
import { IconSymbol } from '@/components/ui/icon-symbol';

export default function ProfileScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const theme = Colors[colorScheme ?? 'light'];
  const [isNotificationsEnabled, setIsNotificationsEnabled] = useState(true);

  return (
    <ScrollView style={[styles.container, { backgroundColor: isDark ? '#000' : '#F2F2F7' }]} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: '#fff' }]}>Profil</Text>
      </View>

      {/* User Info Card */}
      <View style={styles.userCard}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>JD</Text>
          </View>
          <TouchableOpacity style={styles.editBadge}>
            <IconSymbol name="gearshape.fill" size={14} color="#fff" />
          </TouchableOpacity>
        </View>
        <Text style={styles.userName}>Jean Dupont</Text>
        <Text style={styles.userRole}>Patient • Groupe Sanguin A+</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>SÉCURITÉ & SEUILS</Text>
        <SettingItem label="Seuils d'alerte" icon="activity" color="#FF3B30" value="Configuré" />
        <SettingItem label="Contacts d'urgence" icon="paperplane.fill" size={20} color="#007AFF" value="2 contacts" />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>APPAREILS</Text>
        <SettingItem label="CardioSense 2.0" icon="gearshape.fill" color="#34C759" value="Connecté" />
        <SettingItem label="Calibration MPU6050" icon="activity" color="#FF9500" value="OK" />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>MODE DÉMONSTRATION (PROJET)</Text>
        <TouchableOpacity style={styles.demoButton} onPress={() => alert('Simulation de chute envoyée !')}>
          <IconSymbol name="bell.fill" size={18} color="#FF3B30" />
          <Text style={styles.demoButtonText}>Simuler une Chute</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.demoButton} onPress={() => alert('Données simulées activées')}>
          <IconSymbol name="activity" size={18} color="#007AFF" />
          <Text style={styles.demoButtonText}>Simuler Flux de Données</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>PRÉFÉRENCES</Text>
        <View style={styles.settingRow}>
          <View style={styles.settingLabelContainer}>
            <View style={[styles.iconBox, { backgroundColor: '#AF52DE20' }]}>
              <IconSymbol name="bell.fill" size={18} color="#AF52DE" />
            </View>
            <Text style={styles.settingLabel}>Notifications Push</Text>
          </View>
          <Switch 
            value={isNotificationsEnabled} 
            onValueChange={setIsNotificationsEnabled}
            trackColor={{ false: '#767577', true: '#34C759' }}
          />
        </View>
      </View>

      <TouchableOpacity style={styles.logoutButton}>
        <Text style={styles.logoutText}>Se Déconnecter</Text>
      </TouchableOpacity>
      
      <Text style={styles.version}>SmartHealthAlert v1.2.0 • Build 2026</Text>
    </ScrollView>
  );
}

function SettingItem({ label, icon, color, value, size = 18 }: any) {
  return (
    <TouchableOpacity style={styles.settingRow}>
      <View style={styles.settingLabelContainer}>
        <View style={[styles.iconBox, { backgroundColor: color + '20' }]}>
          <IconSymbol name={icon} size={size} color={color} />
        </View>
        <Text style={styles.settingLabel}>{label}</Text>
      </View>
      <View style={styles.settingValueContainer}>
        <Text style={styles.settingValue}>{value}</Text>
        <IconSymbol name="chevron.right" size={16} color="#8E8E93" />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingTop: 60,
    paddingBottom: 100,
  },
  header: {
    paddingHorizontal: 20,
    marginBottom: 25,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  userCard: {
    alignItems: 'center',
    marginBottom: 30,
  },
  avatarContainer: {
    marginBottom: 15,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#fff',
    fontSize: 36,
    fontWeight: 'bold',
  },
  editBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#34C759',
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#000',
  },
  userName: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
  },
  userRole: {
    color: '#8E8E93',
    fontSize: 14,
    marginTop: 4,
  },
  section: {
    marginBottom: 25,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 13,
    color: '#8E8E93',
    fontWeight: '600',
    marginBottom: 10,
    letterSpacing: 0.5,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#1C1C1E',
    padding: 16,
    borderRadius: 20,
    marginBottom: 10,
  },
  settingLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  settingLabel: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  settingValueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingValue: {
    color: '#8E8E93',
    fontSize: 14,
    marginRight: 8,
  },
  demoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1C1C1E',
    padding: 16,
    borderRadius: 20,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#38383A',
  },
  demoButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 15,
  },
  logoutButton: {
    marginHorizontal: 20,
    marginTop: 10,
    backgroundColor: '#FF3B3010',
    padding: 16,
    borderRadius: 20,
    alignItems: 'center',
  },
  logoutText: {
    color: '#FF3B30',
    fontWeight: '700',
    fontSize: 16,
  },
  version: {
    textAlign: 'center',
    color: '#8E8E93',
    fontSize: 12,
    marginTop: 30,
  },
});

