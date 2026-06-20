import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
  StatusBar,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useCustomTheme } from '@/context/ThemeContext';
import { api } from '@/services/api';

export default function RegisterScreen() {
  const router = useRouter();
  const { theme, accentColor } = useCustomTheme();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [securePass, setSecurePass] = useState(true);
  const [secureConfirm, setSecureConfirm] = useState(true);
  const [isSuccess, setIsSuccess] = useState(false);
  const [totpSecret, setTotpSecret] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRegister = async () => {
    if (!name || !email || !phone || !password || !confirmPassword) {
      Alert.alert('Champs requis', 'Veuillez remplir tous les champs');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Erreur', 'Les mots de passe ne correspondent pas');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await api.register(name, email, password, phone);
      if (response && response.totp_secret) {
        setTotpSecret(response.totp_secret);
        setIsSuccess(true);
      } else {
        Alert.alert('Erreur', 'Une réponse inattendue a été renvoyée par le serveur.');
      }
    } catch (error: any) {
      console.error('[Register] Error:', error);
      Alert.alert(
        'Erreur d\'inscription',
        'Impossible de créer le compte. L\'adresse email est peut-être déjà utilisée ou le format des données est incorrect.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <View style={[styles.gradient, { backgroundColor: theme.background }]}>
        <StatusBar barStyle={theme.isDark ? "light-content" : "dark-content"} />
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.container}
        >
          <ScrollView
            contentContainerStyle={[styles.scrollContent, { flexGrow: 1, justifyContent: 'center' }]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.successContainer}>
              <View style={styles.successIconGlow}>
                <Ionicons name="shield-checkmark" size={80} color="#00E5FF" />
              </View>

              <Text style={[styles.title, { color: theme.text, textAlign: 'center', marginTop: 24 }]}>
                Compte créé !
              </Text>
              
              <Text style={[styles.successSubtitle, { color: theme.subtext, textAlign: 'center', marginTop: 10 }]}>
                Votre compte encadrant a été enregistré avec succès sur SmartHealthAlert.
              </Text>

              {/* TOTP Warning Card */}
              <View style={[styles.totpCard, { 
                backgroundColor: theme.isDark ? 'rgba(0, 229, 255, 0.05)' : 'rgba(0, 229, 255, 0.03)',
                borderColor: 'rgba(0, 229, 255, 0.2)' 
              }]}>
                <Ionicons name="information-circle" size={24} color="#00E5FF" style={{ marginBottom: 8 }} />
                <Text style={[styles.totpCardTitle, { color: '#00E5FF' }]}>
                  Double Authentification (2FA) Recommandée
                </Text>
                <Text style={[styles.totpCardText, { color: theme.subtext }]}>
                  Pour sécuriser vos accès et valider la connexion, veuillez ajouter cette clé secrète dans votre application d'authentification (Google Authenticator) :
                </Text>

                {/* Selectable and copyable TextInput */}
                <View style={[styles.totpKeyContainer, { 
                  backgroundColor: theme.isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)',
                  borderColor: theme.isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)'
                }]}>
                  <TextInput
                    style={[styles.totpKeyText, { color: theme.text }]}
                    value={totpSecret ?? ''}
                    editable={false}
                    selectTextOnFocus={true}
                    textAlign="center"
                  />
                </View>
                <Text style={[styles.totpHelpText, { color: theme.subtext }]}>
                  (Appuyez deux fois sur la clé ci-dessus pour la sélectionner et la copier)
                </Text>
              </View>

              {/* Action Button */}
              <TouchableOpacity
                style={[styles.registerButton, { backgroundColor: accentColor, shadowColor: accentColor, width: '100%', marginTop: 24 }]}
                onPress={() => router.replace('/login')}
                activeOpacity={0.85}
              >
                <Text style={[styles.registerButtonText, { color: theme.isDark ? '#0A0E17' : '#FFFFFF' }]}>
                  Se connecter
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    );
  }

  return (
    <View style={[styles.gradient, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={theme.isDark ? "light-content" : "dark-content"} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <ScrollView
          contentContainerStyle={[styles.scrollContent, { flexGrow: 1 }]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* ── Header ── */}
          <View style={styles.header}>
            <View style={[styles.imageGlow, { shadowColor: accentColor }]}>
              <Image
                source={require('../assets/images/doctor_signup.png')}
                style={styles.doctorImage}
              />
            </View>

            <Text style={[styles.title, { color: theme.text }]}>SmartHealthAlert</Text>
            <Text style={[styles.subtitle, { color: theme.subtext }]}>Création de compte Encadrant / Médecin</Text>
          </View>

          {/* ── Form ── */}
          <View style={styles.form}>
            {/* Nom complet */}
            <View style={[styles.inputContainer, { 
              backgroundColor: theme.isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.03)', 
              borderColor: theme.isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)' 
            }]}>
              <Ionicons
                name="person-outline"
                size={20}
                color={theme.subtext}
                style={styles.inputIcon}
              />
              <TextInput
                style={[styles.input, { color: theme.text }]}
                placeholder="Nom complet"
                placeholderTextColor={theme.subtext}
                value={name}
                onChangeText={setName}
              />
            </View>

            {/* Email */}
            <View style={[styles.inputContainer, { 
              backgroundColor: theme.isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.03)', 
              borderColor: theme.isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)' 
            }]}>
              <Ionicons
                name="mail-outline"
                size={20}
                color={theme.subtext}
                style={styles.inputIcon}
              />
              <TextInput
                style={[styles.input, { color: theme.text }]}
                placeholder="Email"
                placeholderTextColor={theme.subtext}
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>

            {/* Téléphone portable */}
            <View style={[styles.inputContainer, { 
              backgroundColor: theme.isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.03)', 
              borderColor: theme.isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)' 
            }]}>
              <Ionicons
                name="call-outline"
                size={20}
                color={theme.subtext}
                style={styles.inputIcon}
              />
              <TextInput
                style={[styles.input, { color: theme.text }]}
                placeholder="Téléphone portable"
                placeholderTextColor={theme.subtext}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
              />
            </View>

            {/* Mot de passe */}
            <View style={[styles.inputContainer, { 
              backgroundColor: theme.isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.03)', 
              borderColor: theme.isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)' 
            }]}>
              <Ionicons
                name="lock-closed-outline"
                size={20}
                color={theme.subtext}
                style={styles.inputIcon}
              />
              <TextInput
                style={[styles.input, { color: theme.text }]}
                placeholder="Mot de passe"
                placeholderTextColor={theme.subtext}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={securePass}
              />
              <TouchableOpacity
                onPress={() => setSecurePass(!securePass)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons
                  name={securePass ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={theme.subtext}
                />
              </TouchableOpacity>
            </View>

            {/* Confirmer mot de passe */}
            <View style={[styles.inputContainer, { 
              backgroundColor: theme.isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.03)', 
              borderColor: theme.isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)' 
            }]}>
              <Ionicons
                name="shield-checkmark-outline"
                size={20}
                color={theme.subtext}
                style={styles.inputIcon}
              />
              <TextInput
                style={[styles.input, { color: theme.text }]}
                placeholder="Confirmer mot de passe"
                placeholderTextColor={theme.subtext}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={secureConfirm}
              />
              <TouchableOpacity
                onPress={() => setSecureConfirm(!secureConfirm)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons
                  name={secureConfirm ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={theme.subtext}
                />
              </TouchableOpacity>
            </View>

            {/* CTA Button */}
            <TouchableOpacity
              style={[styles.registerButton, { backgroundColor: accentColor, shadowColor: accentColor }, isSubmitting && { opacity: 0.7 }]}
              onPress={handleRegister}
              disabled={isSubmitting}
              activeOpacity={0.85}
            >
              {isSubmitting ? (
                <ActivityIndicator color={theme.isDark ? '#0A0E17' : '#FFFFFF'} />
              ) : (
                <Text style={[styles.registerButtonText, { color: theme.isDark ? '#0A0E17' : '#FFFFFF' }]}>Créer mon compte</Text>
              )}
            </TouchableOpacity>

            {/* Footer */}
            <View style={styles.footer}>
              <Text style={[styles.footerText, { color: theme.subtext }]}>Déjà un compte ? </Text>
              <TouchableOpacity onPress={() => router.back()}>
                <Text style={[styles.signInText, { color: accentColor }]}>Se connecter</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 28,
    paddingTop: 40,
    paddingBottom: 40,
  },

  /* ── Header ── */
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  imageGlow: {
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 30,
    elevation: 10,
    marginBottom: 16,
  },
  doctorImage: {
    width: 140,
    height: 140,
    resizeMode: 'contain',
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    letterSpacing: 0.3,
  },

  /* ── Form ── */
  form: {
    gap: 14,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 16,
    height: 56,
    paddingHorizontal: 16,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
  },

  /* ── Button ── */
  registerButton: {
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 6,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 8,
  },
  registerButtonText: {
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 0.4,
  },

  /* ── Footer ── */
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 18,
  },
  footerText: {
    fontSize: 14,
  },
  signInText: {
    fontSize: 14,
    fontWeight: '700',
  },

  /* ── Success Screen ── */
  successContainer: {
    alignItems: 'center',
    paddingVertical: 20,
    width: '100%',
  },
  successIconGlow: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(0, 229, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 5,
  },
  successSubtitle: {
    fontSize: 16,
    lineHeight: 22,
    marginBottom: 20,
  },
  totpCard: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    width: '100%',
    marginTop: 10,
  },
  totpCardTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 6,
    textAlign: 'center',
  },
  totpCardText: {
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
    marginBottom: 16,
  },
  totpKeyContainer: {
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    width: '100%',
    alignItems: 'center',
    marginBottom: 8,
  },
  totpKeyText: {
    fontSize: 13,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    fontWeight: 'bold',
    letterSpacing: 0.5,
    width: '100%',
    textAlign: 'center',
  },
  totpHelpText: {
    fontSize: 11,
    fontStyle: 'italic',
    textAlign: 'center',
  },
});
