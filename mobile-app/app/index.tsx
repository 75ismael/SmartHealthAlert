import { useRouter } from 'expo-router';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions, Image, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const TEAL = '#3D8C84';
const TEAL_LIGHT = '#E8F5F3';

export default function StartupScreen() {
    const router = useRouter();
    const { width } = useWindowDimensions();
    const isTablet = width >= 768;

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: isTablet ? '#F7F9FC' : '#FFFFFF' }]}>
            <View style={[styles.innerContainer, isTablet && styles.tabletContainer]}>
                <View style={styles.topBlob} />

                <View style={styles.illustrationContainer}>
                    <Image
                        source={require('../assets/images/doctors_welcome.png')}
                        style={styles.illustration}
                        resizeMode="contain"
                    />
                </View>

                <View style={styles.content}>
                    <Text style={styles.title}>Welcome to Medico</Text>
                    <Text style={styles.subtitle}>
                        Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor.
                    </Text>
                </View>

                <View style={styles.buttonContainer}>
                    <TouchableOpacity
                        style={styles.primaryButton}
                        onPress={() => router.push('/register')}
                        activeOpacity={0.85}
                    >
                        <Text style={styles.primaryButtonText}>Create an Account</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.secondaryButton}
                        onPress={() => router.push('/login')}
                        activeOpacity={0.85}
                    >
                        <Text style={styles.secondaryButtonText}>Login</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { 
        flex: 1, 
        backgroundColor: '#F7F9FC', // Light modern background outside tablet card
    },
    innerContainer: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingBottom: 35,
        width: '100%',
    },
    tabletContainer: {
        maxWidth: 480,
        maxHeight: 800,
        alignSelf: 'center',
        borderRadius: 24,
        marginVertical: 40,
        shadowColor: '#1A1A2E',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.08,
        shadowRadius: 24,
        elevation: 6,
        borderWidth: 1,
        borderColor: '#E8F1F0',
        overflow: 'hidden',
    },
    topBlob: {
        position: 'absolute', 
        top: -80,
        left: -80,
        width: 400, 
        height: 240,
        borderRadius: 150, 
        backgroundColor: TEAL_LIGHT,
    },
    illustrationContainer: {
        marginTop: 60, 
        alignItems: 'center', 
        justifyContent: 'center', 
        height: 300, 
        width: '85%',
    },
    illustration: {
        width: '100%',
        height: '100%',
    },
    content: { 
        paddingHorizontal: 36, 
        alignItems: 'center', 
        marginTop: 10,
    },
    title: { 
        fontSize: 26, 
        fontWeight: '700', 
        color: '#1A1A2E', 
        textAlign: 'center', 
        marginBottom: 10,
    },
    subtitle: { 
        fontSize: 14, 
        color: '#9E9E9E', 
        textAlign: 'center', 
        lineHeight: 22,
    },
    buttonContainer: { 
        width: '100%', 
        paddingHorizontal: 32, 
        gap: 14,
    },
    primaryButton: {
        backgroundColor: TEAL, 
        borderRadius: 12, 
        paddingVertical: 16, 
        alignItems: 'center',
        shadowColor: TEAL,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 6,
        elevation: 3,
    },
    primaryButtonText: { 
        color: '#FFF', 
        fontSize: 16, 
        fontWeight: '600',
    },
    secondaryButton: {
        borderWidth: 1.5, 
        borderColor: TEAL, 
        borderRadius: 12,
        paddingVertical: 15, 
        alignItems: 'center',
        backgroundColor: '#FFF',
    },
    secondaryButtonText: { 
        color: TEAL, 
        fontSize: 16, 
        fontWeight: '600',
    },
});