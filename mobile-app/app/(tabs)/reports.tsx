import React from 'react';
import { StyleSheet, View, Text, ScrollView, Dimensions } from 'react-native';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';
import { LineChart, BarChart } from 'react-native-chart-kit';
import { IconSymbol } from '@/components/ui/icon-symbol';

const { width } = Dimensions.get('window');

export default function ReportsScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];
  const isDark = colorScheme === 'dark';

  return (
    <ScrollView style={[styles.container, { backgroundColor: isDark ? '#000' : '#F2F2F7' }]} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: '#fff' }]}>Rapports de santé</Text>
        <Text style={styles.subtitle}>Analyses hebdomadaires</Text>
      </View>

      {/* Heart Rate Summary */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Moyenne du Rythme Cardiaque</Text>
        <LineChart
          data={{
            labels: ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"],
            datasets: [{ data: [72, 75, 71, 80, 74, 68, 70] }]
          }}
          width={width - 40}
          height={200}
          chartConfig={{
            backgroundColor: '#1C1C1E',
            backgroundGradientFrom: '#1C1C1E',
            backgroundGradientTo: '#1C1C1E',
            decimalPlaces: 0,
            color: (opacity = 1) => `rgba(255, 59, 48, ${opacity})`,
            labelColor: (opacity = 1) => `rgba(142, 142, 147, ${opacity})`,
            style: { borderRadius: 16 },
            propsForDots: { r: "4", strokeWidth: "2", stroke: "#FF3B30" }
          }}
          bezier
          style={styles.chart}
        />
      </View>

      {/* Activity Summary */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Activité Physique (kcal)</Text>
        <BarChart
          data={{
            labels: ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"],
            datasets: [{ data: [300, 450, 280, 500, 320, 600, 550] }]
          }}
          width={width - 40}
          height={200}
          yAxisLabel=""
          yAxisSuffix=""
          chartConfig={{
            backgroundColor: '#1C1C1E',
            backgroundGradientFrom: '#1C1C1E',
            backgroundGradientTo: '#1C1C1E',
            decimalPlaces: 0,
            color: (opacity = 1) => `rgba(255, 149, 0, ${opacity})`,
            labelColor: (opacity = 1) => `rgba(142, 142, 147, ${opacity})`,
            style: { borderRadius: 16 },
          }}
          style={styles.chart}
        />
      </View>

      {/* Insights Card */}
      <View style={styles.insightCard}>
        <View style={styles.insightHeader}>
          <IconSymbol name="activity" size={20} color="#007AFF" />
          <Text style={styles.insightTitle}>Analyse du Système</Text>
        </View>
        <Text style={styles.insightText}>
          Votre rythme cardiaque a été 5% plus stable cette semaine par rapport à la semaine dernière. 
          Bon travail sur votre activité physique régulière !
        </Text>
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingTop: 60,
    paddingBottom: 100,
  },
  header: {
    paddingHorizontal: 20,
    marginBottom: 25,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: 16,
    color: '#8E8E93',
    marginTop: 4,
  },
  section: {
    marginHorizontal: 20,
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '700',
    marginBottom: 15,
  },
  chart: {
    borderRadius: 20,
  },
  insightCard: {
    backgroundColor: '#1C1C1E',
    marginHorizontal: 20,
    padding: 20,
    borderRadius: 24,
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
  },
  insightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  insightTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    marginLeft: 10,
  },
  insightText: {
    color: '#8E8E93',
    fontSize: 14,
    lineHeight: 20,
  },
});
