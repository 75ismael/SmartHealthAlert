import { View, Text, StyleSheet, Image } from "react-native";

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Monitoring cardiaque</Text>
      <Text style={styles.subtitle}>Vue d’ensemble de votre santé</Text>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>❤️ Fréquence cardiaque</Text>

        <View style={styles.heartRow}>
          <View>
            <Text style={styles.bpm}>
              78 <Text style={styles.bpmUnit}>BPM</Text>
            </Text>
            <Text style={styles.normal}>Normal ●</Text>
            <Text style={styles.resting}>Reposant</Text>
          </View>

          <View style={styles.circle}>
            <Text style={styles.bigHeart}>❤️</Text>
          </View>
        </View>

        <View style={styles.infoBar}>
          <Text style={styles.infoText}>ⓘ Fréquence cardiaque normale</Text>
          <Text style={styles.infoValue}>60–100 BPM</Text>
        </View>
      </View>

      <View style={styles.card}>
        <View style={styles.ecgHeader}>
          <Text style={styles.cardLabel}>〰️ ECG en temps réel</Text>
          <Text style={styles.gain}>Gain: 10mm/mV</Text>
        </View>

        <Image
          source={require('../../assets/images/ecg.png')}
          style={styles.ecgImage}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#070B16",
    padding: 24,
    paddingTop: 70,
  },

  title: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#FFFFFF",
  },

  subtitle: {
    fontSize: 18,
    color: "#8F9BB3",
    marginTop: 6,
    marginBottom: 28,
  },

  card: {
    backgroundColor: "#111827",
    borderRadius: 24,
    padding: 22,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#252C3A",
  },

  cardLabel: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 18,
  },

  heartRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  bpm: {
    fontSize: 58,
    fontWeight: "bold",
    color: "#FFFFFF",
  },

  bpmUnit: {
    fontSize: 24,
    fontWeight: "500",
  },

  normal: {
    fontSize: 20,
    fontWeight: "700",
    color: "#32D76E",
    marginTop: 6,
  },

  resting: {
    fontSize: 17,
    color: "#8F9BB3",
    marginTop: 8,
  },

  circle: {
    width: 135,
    height: 135,
    borderRadius: 70,
    borderWidth: 10,
    borderColor: "#32D76E",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#151B2A",
  },

  bigHeart: {
    fontSize: 54,
  },

  infoBar: {
    marginTop: 24,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#2A3344",
    padding: 14,
    flexDirection: "row",
    justifyContent: "space-between",
  },

  infoText: {
    color: "#FFFFFF",
    fontSize: 14,
  },

  infoValue: {
    color: "#32D76E",
    fontSize: 14,
    fontWeight: "700",
  },

  ecgPlaceholder: {
    marginTop: 16,
  },

  ecgImage: {
    width: "100%",
    height: 180,
    borderRadius: 14,
    resizeMode: "cover",
    marginTop: 14,
  },

  placeholderText: {
    color: '#8F9BB3',
    fontSize: 18,
  },

  ecgHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  gain: {
    color: "#8F9BB3",
    fontSize: 14,
  },

  ecgImage: {
    width: "100%",
    height: 150,
    marginTop: 10,
  },
});