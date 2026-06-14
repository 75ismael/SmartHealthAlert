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

// import DoctorImage from './assets/doctor_login.png';

export default function LoginScreen({ navigation }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [rememberMe, setRememberMe] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView
                contentContainerStyle={styles.scroll}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                {/* Top blob + title */}
                <View style={styles.headerWrapper}>
                    <View style={styles.topBlob} />
                    <Text style={styles.headerTitle}>Login</Text>

                    {/* Doctor Illustration */}
                    <View style={styles.illustrationContainer}>
                        {/* Replace with: <Image source={DoctorImage} style={styles.illustration} resizeMode="contain" /> */}
                        <View style={styles.illustrationPlaceholder}>
                            <Text style={styles.placeholderEmoji}>👩‍⚕️</Text>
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

                    {/* Password */}
                    <Text style={[styles.label, { marginTop: 18 }]}>Password</Text>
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

                    {/* Remember Me + Forgot */}
                    <View style={styles.rememberRow}>
                        <TouchableOpacity
                            style={styles.checkboxRow}
                            onPress={() => setRememberMe(v => !v)}
                        >
                            <View style={[styles.checkbox, rememberMe && styles.checkboxActive]}>
                                {rememberMe && <Text style={styles.checkmark}>✓</Text>}
                            </View>
                            <Text style={styles.rememberText}>Remember Me</Text>
                        </TouchableOpacity>

                        <TouchableOpacity onPress={() => navigation?.navigate('ForgotPassword')}>
                            <Text style={styles.forgotText}>Forgot Password?</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Login button */}
                    <TouchableOpacity
                        style={styles.primaryButton}
                        onPress={() => navigation?.navigate('Home')}
                        activeOpacity={0.85}
                    >
                        <Text style={styles.primaryButtonText}>Login</Text>
                    </TouchableOpacity>

                    {/* Sign up link */}
                    <View style={styles.signupRow}>
                        <Text style={styles.signupPrompt}>Don't have an Account? </Text>
                        <TouchableOpacity onPress={() => navigation?.navigate('Signup')}>
                            <Text style={styles.signupLink}>Sign up</Text>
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
        paddingBottom: 16,
        overflow: 'visible',
    },
    topBlob: {
        position: 'absolute',
        top: -50,
        width: width * 1.2,
        height: 200,
        borderRadius: 180,
        backgroundColor: TEAL_LIGHT,
    },
    headerTitle: {
        marginTop: 30,
        fontSize: 26,
        fontWeight: '700',
        color: '#1A1A2E',
        zIndex: 1,
    },
    illustrationContainer: {
        width: 180,
        height: 200,
        alignItems: 'center',
        justifyContent: 'flex-end',
        marginTop: 8,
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
        paddingTop: 8,
        paddingBottom: 40,
    },
    label: {
        fontSize: 13,
        fontWeight: '600',
        color: '#444',
        marginBottom: 8,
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
    rememberRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 16,
        marginBottom: 28,
    },
    checkboxRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    checkbox: {
        width: 18,
        height: 18,
        borderRadius: 4,
        borderWidth: 1.5,
        borderColor: '#BCBCBC',
        alignItems: 'center',
        justifyContent: 'center',
    },
    checkboxActive: {
        backgroundColor: TEAL,
        borderColor: TEAL,
    },
    checkmark: {
        color: '#fff',
        fontSize: 11,
        fontWeight: '700',
    },
    rememberText: {
        fontSize: 13,
        color: '#666',
    },
    forgotText: {
        fontSize: 13,
        color: TEAL,
        fontWeight: '600',
    },
    primaryButton: {
        backgroundColor: TEAL,
        borderRadius: 30,
        paddingVertical: 16,
        alignItems: 'center',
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
    signupRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 22,
    },
    signupPrompt: {
        fontSize: 13,
        color: '#888',
    },
    signupLink: {
        fontSize: 13,
        color: TEAL,
        fontWeight: '700',
    },
});