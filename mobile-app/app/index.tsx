import React from 'react';
import { useRouter } from 'expo-router';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  useWindowDimensions,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useCustomTheme } from '@/context/ThemeContext';

export default function StartupScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { accentColor } = useCustomTheme();
  const isTablet = width >= 768;

  return (
    <LinearGradient colors={['#0A0E17', '#101829']} style={styles.gradient}>
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={styles.safeArea}>
        <View style={[styles.innerContainer, isTablet && styles.tabletContainer]}>
          
          {/* ── Illustration ── */}
          <View style={styles.illustrationContainer}>
            <View style={[styles.imageGlow, { shadowColor: accentColor }]}>
              <Image
                source={require('../assets/images/doctors_welcome.png')}
                style={styles.illustration}
                resizeMode="contain"
              />
            </View>
          </View>

          {/* ── Content ── */}
          <View style={styles.content}>
            <View style={styles.badge}>
              <Ionicons name="shield-checkmark" size={14} color="#00E676" />
              <Text style={styles.badgeText}>Surveillance Médicale Connectée</Text>
            </View>
            <Text style={styles.title}>SmartHealthAlert</Text>
            <Text style={styles.subtitle}>
              Monitorer les constantes vitales en temps réel pour prévenir les risques.
            </Text>
          </View>

          {/* ── Buttons ── */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.primaryButton, { backgroundColor: accentColor, shadowColor: accentColor }]}
              onPress={() => router.push('/login')}
              activeOpacity={0.85}
            >
              <Text style={styles.primaryButtonText}>Se Connecter</Text>
              <Ionicons name="arrow-forward" size={18} color="#0A0E17" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() => router.push('/register')}
              activeOpacity={0.85}
            >
              <Text style={styles.secondaryButtonText}>Créer un compte</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  innerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
    paddingBottom: 40,
    paddingTop: 20,
    width: '100%',
  },
  tabletContainer: {
    maxWidth: 500,
    alignSelf: 'center',
  },

  /* ── Illustration ── */
  illustrationContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    maxHeight: 350,
  },
  imageGlow: {
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 40,
    elevation: 10,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    height: '100%',
  },
  illustration: {
    width: '90%',
    height: '90%',
  },

  /* ── Content ── */
  content: {
    alignItems: 'center',
    marginBottom: 40,
    width: '100%',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 230, 118, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.2)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 16,
    gap: 6,
  },
  badgeText: {
    color: '#00E676',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 34,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 12,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    color: '#8E9BB3',
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 10,
  },

  /* ── Buttons ── */
  buttonContainer: {
    width: '100%',
    gap: 16,
  },
  primaryButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    borderRadius: 18,
    height: 58,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 8,
  },
  primaryButtonText: {
    color: '#0A0E17',
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  secondaryButton: {
    justifyContent: 'center',
    alignItems: 'center',
    height: 58,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  secondaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});