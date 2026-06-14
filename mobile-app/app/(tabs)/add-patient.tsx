import { useRouter } from 'expo-router';
import { patients } from '../../data/patients';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
  StyleSheet
} from 'react-native';

export default function AddPatientScreen() {
  const [firstname, setFirstname] = useState('');
  const [lastname, setLastname] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [bloodType, setBloodType] = useState('');
  const [macAddress, setMacAddress] = useState('');
  const [minHeartRate, setMinHeartRate] = useState('');
  const [maxHeartRate, setMaxHeartRate] = useState('');
  const [minSpo2, setMinSpo2] = useState('');
  const router = useRouter();

  const handleCreatePatient = async () => {
    if (
      !firstname ||
      !lastname ||
      !birthDate ||
      !bloodType ||
      !macAddress ||
      !minHeartRate ||
      !maxHeartRate ||
      !minSpo2
    ) {
      Alert.alert(
        "Erreur",
        "Veuillez remplir tous les champs"
      );
      return;
    }

    const patientData = {
      id: Date.now().toString(),
      firstname_pat: firstname,
      lastname_pat: lastname,
      date_of_birth: birthDate,
      blood_type: bloodType,
      mac_address_assigned: macAddress,
      threshold_config: {
        min_heart_rate: Number(minHeartRate),
        max_heart_rate: Number(maxHeartRate),
        min_spo2: Number(minSpo2),
      },
    };

    // Vérifier si le patient existe déjà
    const patientExists = patients.some(
      (patient) =>
        patient.firstname_pat.toLowerCase() === firstname.toLowerCase() &&
        patient.lastname_pat.toLowerCase() === lastname.toLowerCase() &&
        patient.date_of_birth === birthDate
    );

    if (patientExists) {
      Alert.alert(
        "Patient déjà existant",
        "Ce patient est déjà enregistré."
      );
      return;
    }

    patients.push(patientData);

    // Sauvegarder les patients
    AsyncStorage.setItem(
      'patients',
      JSON.stringify(patients)
    );

    Alert.alert(
      "Succès",
      "Patient créé avec succès",
      [
        {
          text: "OK",
          onPress: () => router.push('/patients')
        }
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Créer un Patient</Text>

      <TextInput
        style={styles.input}
        placeholder="Prénom"
        value={firstname}
        onChangeText={setFirstname}
      />

      <TextInput
        style={styles.input}
        placeholder="Nom"
        value={lastname}
        onChangeText={setLastname}
      />

      <TextInput
        style={styles.input}
        placeholder="Date de naissance (YYYY-MM-DD)"
        value={birthDate}
        onChangeText={setBirthDate}
      />

      <TextInput
        style={styles.input}
        placeholder="Groupe sanguin"
        value={bloodType}
        onChangeText={setBloodType}
      />

      <TextInput
        style={styles.input}
        placeholder="Adresse MAC ESP32"
        value={macAddress}
        onChangeText={setMacAddress}
      />

      <Text style={styles.section}>
        Seuils physiologiques
      </Text>

      <TextInput
        style={styles.input}
        placeholder="BPM minimum"
        keyboardType="numeric"
        value={minHeartRate}
        onChangeText={setMinHeartRate}
      />

      <TextInput
        style={styles.input}
        placeholder="BPM maximum"
        keyboardType="numeric"
        value={maxHeartRate}
        onChangeText={setMaxHeartRate}
      />

      <TextInput
        style={styles.input}
        placeholder="SpO2 minimum"
        keyboardType="numeric"
        value={minSpo2}
        onChangeText={setMinSpo2}
      />

      <TouchableOpacity
        style={styles.button}
        onPress={handleCreatePatient}
      >
        <Text style={styles.buttonText}>
          Créer le patient
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
    marginTop: 40,
  },
  section: {
    fontSize: 18,
    fontWeight: '600',
    marginVertical: 15,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 10,
    marginTop: 20,
    marginBottom: 40,
  },
  buttonText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: 'bold',
    fontSize: 16,
  },
});

