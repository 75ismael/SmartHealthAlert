import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Image,
    Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

// Replace with your actual 3D illustration assets
// import DoctorsImage from './assets/doctors.png';

export default function StartupScreen({ navigation }) {
    return (
        <SafeAreaView style={styles.container}>
            {/* Top blob shape */}
            <View style={styles.topBlob} />

            {/* Doctors Illustration */}
            <View style={styles.illustrationContainer}>
                {/* Replace with: <Image source={DoctorsImage} style={styles.illustration} resizeMode="contain" /> */}
                <View style={styles.illustrationPlaceholder}>
                    <Text style={styles.placeholderEmoji}>👨‍⚕️👨🏿‍⚕️</Text>
                </View>
            </View>

            {/* Text Content */}
            <View style={styles.content}>
                <Text style={styles.title}>Welcome to Medico</Text>
                <Text style={styles.subtitle}>
                    Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do
                    eiusmod tempor incididunt.
                </Text>
            </View>

            {/* Buttons */}
            <View style={styles.buttonContainer}>
                <TouchableOpacity
                    style={styles.primaryButton}
                    onPress={() => navigation?.navigate('Signup')}
                    activeOpacity={0.85}
                >
                    <Text style={styles.primaryButtonText}>Create an Account</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.secondaryButton}
                    onPress={() => navigation?.navigate('Login')}
                    activeOpacity={0.85}
                >
                    <Text style={styles.secondaryButtonText}>Login</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const TEAL = '#3D8C84';
const TEAL_LIGHT = '#E8F5F3';

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        alignItems: 'center',
    },
    topBlob: {
        position: 'absolute',
        top: -60,
        width: width * 1.3,
        height: 220,
        borderRadius: 200,
        backgroundColor: TEAL_LIGHT,
        alignSelf: 'center',
    },
    illustrationContainer: {
        marginTop: 60,
        width: width * 0.72,
        height: 300,
        alignItems: 'center',
        justifyContent: 'flex-end',
    },
    illustration: {
        width: '100%',
        height: '100%',
    },
    illustrationPlaceholder: {
        width: 200,
        height: 200,
        alignItems: 'center',
        justifyContent: 'center',
    },
    placeholderEmoji: {
        fontSize: 80,
    },
    content: {
        paddingHorizontal: 36,
        alignItems: 'center',
        marginTop: 24,
    },
    title: {
        fontSize: 26,
        fontWeight: '700',
        color: '#1A1A2E',
        textAlign: 'center',
        letterSpacing: 0.3,
        marginBottom: 12,
    },
    subtitle: {
        fontSize: 13,
        color: '#9A9A9A',
        textAlign: 'center',
        lineHeight: 20,
    },
    buttonContainer: {
        width: '100%',
        paddingHorizontal: 32,
        marginTop: 40,
        gap: 14,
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
    secondaryButton: {
        borderWidth: 1.5,
        borderColor: TEAL,
        borderRadius: 30,
        paddingVertical: 15,
        alignItems: 'center',
        backgroundColor: 'transparent',
    },
    secondaryButtonText: {
        color: TEAL,
        fontSize: 15,
        fontWeight: '600',
        letterSpacing: 0.3,
    },
});