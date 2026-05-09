import { View, Text, StyleSheet, Image } from "react-native";

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.appTitle}>SmartHealthAlert</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Monitoring vital</Text>

        <Text style={styles.heart}>❤️</Text>

        <Text style={styles.bpm}>78 BPM</Text>
        <Text style={styles.label}>Rythme cardiaque</Text>

        <Image
          source={require("../../assets/images/ecg.png")}
          style={styles.ecgImage}
          resizeMode="contain"
        />

        <Text style={styles.status}>Signal stable</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F7FB",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  appTitle: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#007AFF",
    marginBottom: 30,
  },

  card: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 25,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },

  cardTitle: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 20,
  },

  heart: {
    fontSize: 42,
    marginBottom: 10,
  },

  bpm: {
    fontSize: 48,
    fontWeight: "bold",
    color: "#E63946",
  },

  label: {
    fontSize: 16,
    color: "#666",
    marginBottom: 20,
  },

  ecgImage: {
    width: 300,
    height: 100,
    marginBottom: 20,
  },

  status: {
    fontSize: 16,
    color: "#2A9D8F",
    fontWeight: "600",
  },
});