import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    Dimensions,
    ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

// import DoctorImage from './assets/doctor_signup.png';

export default function SignupScreen({ navigation }) {
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView
                contentContainerStyle={styles.scroll}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                {/* Header blob + title + illustration */}
                <View style={styles.headerWrapper}>
  <View style={styles.topBlob} />
  <Text style={styles.headerTitle}>Sign up</Text>
  <View style={styles.illustrationContainer}>
    {/* Replace with: <Image source={DoctorImage} style={styles.illustration} resizeMode="contain" /> */}
    <View style={styles.illustrationPlaceholder}>
      <Text style={styles.placeholderEmoji}>🧑🏿‍⚕️</Text>
    </View>
  </View>
</View>

                {/* Form */}
                <View style={styles.formContainer}>
                    {/* Email */}
                    <Text style={styles.label}>Email</Text>
                    <View style={styles.inputWrapper}>
                        <Text style={styles.inputIcon}>✉️</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="demo@email.com"
                            placeholderTextColor="#BCBCBC"
                            keyboardType="email-address"
                            autoCapitalize="none"
                            value={email}
                            onChangeText={setEmail}
                        />
                    </View>

                    {/* Phone */}
                    <Text style={[styles.label, styles.labelSpaced]}>Phone No</Text>
                    <View style={styles.inputWrapper}>
                        <Text style={styles.inputIcon}>📱</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="+91 000-00-000"
                            placeholderTextColor="#BCBCBC"
                            keyboardType="phone-pad"
                            value={phone}
                            onChangeText={setPhone}
                        />
                    </View>

                    {/* Password */}
                    <Text style={[styles.label, styles.labelSpaced]}>Password</Text>
                    <View style={styles.inputWrapper}>
                        <Text style={styles.inputIcon}>🔒</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="••••••••"
                            placeholderTextColor="#BCBCBC"
                            secureTextEntry={!showPassword}
                            value={password}
                            onChangeText={setPassword}
                        />
                        <TouchableOpacity onPress={() => setShowPassword(v => !v)}>
                            <Text style={styles.eyeIcon}>{showPassword ? '🙈' : '👁️'}</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Confirm Password */}
                    <Text style={[styles.label, styles.labelSpaced]}>Confirm Password</Text>
                    <View style={styles.inputWrapper}>
                        <Text style={styles.inputIcon}>🔒</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="••••••••"
                            placeholderTextColor="#BCBCBC"
                            secureTextEntry={!showConfirm}
                            value={confirmPassword}
                            onChangeText={setConfirmPassword}
                        />
                        <TouchableOpacity onPress={() => setShowConfirm(v => !v)}>
                            <Text style={styles.eyeIcon}>{showConfirm ? '🙈' : '👁️'}</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Create Account button */}
                    <TouchableOpacity
                        style={styles.primaryButton}
                        onPress={() => navigation?.navigate('Home')}
                        activeOpacity={0.85}
                    >
                        <Text style={styles.primaryButtonText}>Create an Account</Text>
                    </TouchableOpacity>

                    {/* Login link */}
                    <View style={styles.loginRow}>
                        <Text style={styles.loginPrompt}>Already have an Account? </Text>
                        <TouchableOpacity onPress={() => navigation?.navigate('Login')}>
                            <Text style={styles.loginLink}>Login</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const TEAL = '#3D8C84';
const TEAL_LIGHT = '#E8F5F3';

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    scroll: {
        flexGrow: 1,
    },
    headerWrapper: {
    alignItems: 'center',
    overflow: 'visible',
    paddingBottom: 8,
    position: 'relative',
},
    topBlob: {
        position: 'absolute',
        top: 0,
        width: width * 1.2,
        height: 210,
        borderRadius: 0,
        backgroundColor: TEAL,
    },
    headerTitle: {
        marginTop: 28,
        fontSize: 26,
        fontWeight: '700',
        color: '#FFFFFF',
        zIndex: 1,
    },
    illustrationContainer: {
        width: 160,
        height: 180,
        alignItems: 'center',
        justifyContent: 'flex-end',
        marginTop: 4,
        zIndex: 1,
    },
    illustrationPlaceholder: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    placeholderEmoji: {
        fontSize: 80,
    },
    formContainer: {
        paddingHorizontal: 28,
        paddingTop: 12,
        paddingBottom: 40,
    },
    label: {
        fontSize: 13,
        fontWeight: '600',
        color: '#444',
        marginBottom: 8,
    },
    labelSpaced: {
        marginTop: 16,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 12,
        backgroundColor: '#FAFAFA',
    },
    inputIcon: {
        fontSize: 16,
        marginRight: 8,
    },
    input: {
        flex: 1,
        fontSize: 14,
        color: '#333',
        padding: 0,
    },
    eyeIcon: {
        fontSize: 16,
        marginLeft: 6,
    },
    primaryButton: {
        backgroundColor: TEAL,
        borderRadius: 30,
        paddingVertical: 16,
        alignItems: 'center',
        marginTop: 28,
        shadowColor: TEAL,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.35,
        shadowRadius: 10,
        elevation: 6,
    },
    primaryButtonText: {
        color: '#FFFFFF',
        fontSize: 15,
        fontWeight: '600',
        letterSpacing: 0.3,
    },
    loginRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 22,
    },
    loginPrompt: {
        fontSize: 13,
        color: '#888',
    },
    loginLink: {
        fontSize: 13,
        color: TEAL,
        fontWeight: '700',
    },
});