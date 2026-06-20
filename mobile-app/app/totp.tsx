import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useHealth } from '@/context/HealthContext';
import { api } from '@/services/api';

export default function TotpScreen() {
  const router = useRouter();
  const { tempToken, email } = useLocalSearchParams(); 
  const { login: finishLogin } = useHealth();
  
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const inputsRef = useRef<(TextInput | null)[]>([]);

  useEffect(() => {
    setTimeout(() => {
      inputsRef.current[0]?.focus();
    }, 100);
  }, []);

  const handleCodeChange = (text: string, index: number) => {
    const sanitized = text.replace(/[^0-9]/g, '');
    if (!sanitized && text !== '') return;

    const newCode = [...code];
    
    if (sanitized.length > 1) {
      const chars = sanitized.split('').slice(0, 6);
      chars.forEach((c, i) => {
        if (index + i < 6) newCode[index + i] = c;
      });
      setCode(newCode);
      const nextEmpty = newCode.findIndex(c => c === '');
      if (nextEmpty !== -1) {
        inputsRef.current[nextEmpty]?.focus();
      } else {
        inputsRef.current[5]?.focus();
      }
      return;
    }

    newCode[index] = sanitized;
    setCode(newCode);
    setError('');

    if (sanitized && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && !code[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const verifyTotp = async () => {
    const fullCode = code.join('');
    if (fullCode.length !== 6) {
      setError('Veuillez entrer les 6 chiffres.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const res = await api.verifyTotp((email || '') as string, fullCode);
      
      if (res.success) {
        // Si on a un vrai token, on est déjà connecté dans le context. Sinon (mode démo), on simule.
        if (!tempToken || tempToken === 'dummy') {
          await finishLogin("dummy", "dummy"); 
        }
        router.replace('/(tabs)');
      } else {
        setError('Code incorrect. Veuillez réessayer.');
      }
    } catch (e) {
      setError('Erreur de connexion au serveur.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <LinearGradient colors={['#0A0E17', '#101829']} style={styles.gradient}>
      <StatusBar barStyle="light-content" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton} 
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          
          <View style={styles.iconGlow}>
            <Ionicons name="shield-checkmark" size={64} color="#00E5FF" />
          </View>
          
          <Text style={styles.title}>Double Authentification</Text>
          <Text style={styles.subtitle}>
            Veuillez entrer le code à 6 chiffres généré par votre application d'authentification.
          </Text>
        </View>

        <View style={styles.form}>
          <View style={styles.otpContainer}>
            {code.map((digit, index) => (
              <TextInput
                key={index}
                ref={(el) => (inputsRef.current[index] = el)}
                style={[
                  styles.otpInput,
                  digit ? styles.otpInputFilled : null,
                  error ? styles.otpInputError : null
                ]}
                value={digit}
                onChangeText={(t) => handleCodeChange(t, index)}
                onKeyPress={(e) => handleKeyPress(e, index)}
                keyboardType="number-pad"
                maxLength={6} 
                selectTextOnFocus
              />
            ))}
          </View>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <TouchableOpacity
            style={[styles.verifyButton, isLoading && { opacity: 0.7 }]}
            onPress={verifyTotp}
            disabled={isLoading || code.join('').length !== 6}
            activeOpacity={0.85}
          >
            {isLoading ? (
              <ActivityIndicator color="#0A0E17" />
            ) : (
              <Text style={styles.verifyButtonText}>Vérifier</Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 28,
  },
  header: {
    marginTop: 60,
    alignItems: 'center',
    marginBottom: 40,
  },
  backButton: {
    position: 'absolute',
    left: 0,
    top: 0,
    padding: 8,
  },
  iconGlow: {
    shadowColor: '#00E5FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
    marginBottom: 24,
    marginTop: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.6)',
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 10,
  },
  form: {
    alignItems: 'center',
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 24,
  },
  otpInput: {
    width: 45,
    height: 55,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
  },
  otpInputFilled: {
    borderColor: '#00E5FF',
    backgroundColor: 'rgba(0, 229, 255, 0.05)',
  },
  otpInputError: {
    borderColor: '#FF3366',
    backgroundColor: 'rgba(255, 51, 102, 0.05)',
  },
  errorText: {
    color: '#FF3366',
    fontSize: 14,
    marginBottom: 20,
  },
  verifyButton: {
    width: '100%',
    backgroundColor: '#00E5FF',
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#00E5FF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45,
    shadowRadius: 16,
    elevation: 8,
    marginBottom: 24,
  },
  verifyButtonText: {
    color: '#0A0E17',
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
});
