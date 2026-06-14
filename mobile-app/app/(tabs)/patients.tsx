import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Alert,
  TouchableOpacity
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { patients } from '../../data/patients';

export default function PatientsScreen() {
    const router = useRouter();

    const [patientList, setPatientList] =
    React.useState<any[]>([]);

  useFocusEffect(
    React.useCallback(() => {
      const loadPatients = async () => {
        const savedPatients =
          await AsyncStorage.getItem('patients');

        if (savedPatients) {
          const parsedPatients =
            JSON.parse(savedPatients);

          patients.length = 0;
          patients.push(...parsedPatients);

          setPatientList(parsedPatients);
        }
      };

      loadPatients();
    }, [])
  );

  const deletePatient = (patientId: string) => {
    Alert.alert(
      "Supprimer le patient",
      "Êtes-vous sûr de vouloir supprimer ce patient ?",
      [
        {
          text: "Annuler",
          style: "cancel",
        },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: async () => {
            const index = patients.findIndex(
              (p) => p.id === patientId
            );

            if (index !== -1) {
              patients.splice(index, 1);

              await AsyncStorage.setItem(
                'patients',
                JSON.stringify(patients)
              );
            }

            setPatientList([...patients]);
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        Liste des patients
      </Text>

      <FlatList
        data={patientList}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <Text>
            Aucun patient créé
          </Text>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.name}>
                {item.firstname_pat} {item.lastname_pat}
              </Text>

              <View style={styles.statusBadge}>
                <Text style={styles.statusText}>
                  Stable
                </Text>
              </View>
            </View>

            <Text style={styles.info}>
              🩸 Groupe sanguin : {item.blood_type}
            </Text>

            <Text style={styles.info}>
              🎂 Naissance : {item.date_of_birth}
            </Text>

            <Text style={styles.info}>
              ❤️ BPM :{' '}
              {item.threshold_config.min_heart_rate}
              {' - '}
              {item.threshold_config.max_heart_rate}
            </Text>

            <Text style={styles.info}>
              🫁 SpO2 min :{' '}
              {item.threshold_config.min_spo2}
            </Text>

            <TouchableOpacity
              style={styles.deleteButton}
              onPress={() => deletePatient(item.id)}
            >
              <Text style={styles.deleteButtonText}>
                Supprimer
              </Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F6F8',
    padding: 20,
    paddingTop: 50,
  },

  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
  },

  card: {
    backgroundColor: '#fff',
    borderRadius: 22,
    padding: 20,
    marginBottom: 18,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 5,
  },

  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },

  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111',
  },

  statusBadge: {
    backgroundColor: '#E8F8EE',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },

  statusText: {
    color: '#22C55E',
    fontWeight: '600',
  },

  info: {
    fontSize: 16,
    color: '#555',
    marginBottom: 8,
  },

  deleteButton: {
    backgroundColor: '#ff453a',
    padding: 14,
    borderRadius: 14,
    marginTop: 16,
  },

  deleteButtonText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: '700',
    fontSize: 16,
  },
});