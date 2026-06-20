import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  Dimensions,
  StatusBar,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LineChart } from 'react-native-chart-kit';
import { Ionicons } from '@expo/vector-icons';
import { GlassCard } from '@/components/ui/GlassCard';
import { useCustomTheme } from '@/context/ThemeContext';
import { useHealth } from '@/context/HealthContext';
import { useRouter } from 'expo-router';

const { width } = Dimensions.get('window');

/* ── stat cards data ─────────────────────────────────────────── */
const WEEKLY_STATS = [
  { label: 'Moy. BPM', value: '73', unit: 'bpm', icon: 'heart', color: '#FF3366', trend: '+2%' },
  { label: 'SpO2 moy.', value: '97.4', unit: '%', icon: 'water', color: '#00E5FF', trend: 'Stable' },
  { label: 'Alertes', value: '3', unit: 'cette sem.', icon: 'warning', color: '#FFB020', trend: '-1' },
  { label: 'Chutes', value: '0', unit: 'détectées', icon: 'shield-checkmark', color: '#00E676', trend: 'OK' },
];

/* ── chart config factory ───────────────────────────────────── */
const chartCfg = (lineColor: string) => ({
  backgroundColor: 'transparent',
  backgroundGradientFrom: '#0D1829',
  backgroundGradientTo: '#0D1829',
  decimalPlaces: 0,
  color: (opacity = 1) => lineColor.replace('1)', `${opacity})`),
  labelColor: (opacity = 1) => `rgba(142, 155, 179, ${opacity})`,
  style: { borderRadius: 16 },
  propsForDots: { r: '4', strokeWidth: '2', stroke: lineColor.replace('rgba(', '').split(',')[0] },
  propsForBackgroundLines: { stroke: 'rgba(255,255,255,0.04)' },
});

/* ── component ──────────────────────────────────────────────── */
export default function ReportsScreen() {
  const { theme, accentColor } = useCustomTheme();
  const { patients, metrics, alerts } = useHealth();
  const router = useRouter();

  // Calculate average heart rate
  const totalBPM = (metrics || []).reduce((acc: number, cur: any) => acc + (cur.heart_rate || 0), 0);
  const avgBPM = metrics && metrics.length > 0 ? Math.round(totalBPM / metrics.length) : 73;
  
  // Calculate average SpO2
  const totalSpO2 = (metrics || []).reduce((acc: number, cur: any) => acc + (cur.spo2 || 0), 0);
  const avgSpO2 = metrics && metrics.length > 0 ? (totalSpO2 / metrics.length).toFixed(1) : '97.4';
  
  // Calculate alerts and falls counts
  const alertCount = (alerts || []).length;
  const fallCount = (alerts || []).filter((a: any) => (a.alert_type || a.type) === 'CHUTE').length;

  const dynamicWeeklyStats = [
    { label: 'Moy. BPM', value: String(avgBPM), unit: 'bpm', icon: 'heart', color: '#FF3366', trend: '+2%' },
    { label: 'SpO2 moy.', value: String(avgSpO2), unit: '%', icon: 'water', color: '#00E5FF', trend: 'Stable' },
    { label: 'Alertes', value: String(alertCount), unit: 'actuelles', icon: 'warning', color: '#FFB020', trend: 'Système' },
    { label: 'Chutes', value: String(fallCount), unit: 'détectées', icon: 'shield-checkmark', color: '#00E676', trend: 'Statut' },
  ];

  // Extract latest metrics (reverse to show chronological order left-to-right)
  const recentMetrics = [...(metrics || [])].slice(0, 7).reverse();
  const bpmData = recentMetrics.length > 0 ? recentMetrics.map(m => m.heart_rate || 75) : [72, 75, 71, 80, 74, 68, 70];
  const spo2Data = recentMetrics.length > 0 ? recentMetrics.map(m => m.spo2 || 98) : [97, 98, 96, 98, 97, 99, 97];
  const chartLabels = recentMetrics.length > 0 
    ? recentMetrics.map(m => {
        const d = new Date(m.timestamp);
        return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      })
    : ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]} edges={['top']}>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ── */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.text }]}>Rapports de Santé</Text>
          <Text style={[styles.subtitle, { color: theme.subtext }]}>Analyses de la semaine en cours</Text>
        </View>

        {(!patients || patients.length === 0) ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="bar-chart-outline" size={60} color={theme.subtext} style={{ marginBottom: 20 }} />
            <Text style={[styles.emptyTitle, { color: theme.text }]}>Aucun rapport</Text>
            <Text style={[styles.emptySubtitle, { color: theme.subtext }]}>
              Ajoutez un patient pour commencer à collecter des données et générer des rapports.
            </Text>
            <TouchableOpacity 
              style={[styles.emptyButton, { borderColor: accentColor }]}
              onPress={() => router.navigate('/add-patient')}
              activeOpacity={0.8}
            >
              <Ionicons name="add-circle-outline" size={20} color={theme.text} style={{ marginRight: 8 }} />
              <Text style={[styles.emptyButtonText, { color: theme.text }]}>Ajouter un patient</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {/* ── Stats row ── */}
        <View style={styles.statsGrid}>
          {dynamicWeeklyStats.map((s) => (
            <GlassCard key={s.label} style={styles.statCard}>
              <View style={[styles.statIconBox, { backgroundColor: s.color + '18' }]}>
                <Ionicons name={s.icon as any} size={18} color={s.color} />
              </View>
              <Text style={[styles.statValue, { color: theme.text }]}>{s.value}</Text>
              <Text style={[styles.statUnit, { color: theme.subtext }]}>{s.unit}</Text>
              <Text style={[styles.statLabel, { color: theme.subtext }]}>{s.label}</Text>
              <View style={[styles.trendBadge, { backgroundColor: s.color + '20' }]}>
                <Text style={[styles.trendText, { color: s.color }]}>{s.trend}</Text>
              </View>
            </GlassCard>
          ))}
        </View>

        {/* ── Heart Rate chart ── */}
        <GlassCard style={styles.chartCard}>
          <View style={styles.chartHeader}>
            <View style={styles.chartTitleRow}>
              <Ionicons name="heart" size={18} color="#FF3366" />
              <Text style={[styles.chartTitle, { color: theme.text }]}>Rythme Cardiaque Moyen</Text>
            </View>
            <Text style={[styles.chartPeriod, { color: theme.subtext }]}>7 derniers jours</Text>
          </View>

          <LineChart
            data={{
              labels: chartLabels,
              datasets: [{ data: bpmData }],
            }}
            width={width - 80}
            height={180}
            yAxisSuffix=""
            chartConfig={chartCfg('rgba(255, 51, 102, 1)')}
            bezier
            style={styles.chart}
          />

          {/* normal zone indicator */}
          <View style={styles.normalZone}>
            <View style={styles.normalDot} />
            <Text style={styles.normalText}>Zone normale : 60 – 100 BPM</Text>
          </View>
        </GlassCard>

        {/* ── SpO2 chart ── */}
        <GlassCard style={styles.chartCard}>
          <View style={styles.chartHeader}>
            <View style={styles.chartTitleRow}>
              <Ionicons name="water" size={18} color="#00E5FF" />
              <Text style={[styles.chartTitle, { color: theme.text }]}>Saturation en Oxygène (SpO2)</Text>
            </View>
            <Text style={[styles.chartPeriod, { color: theme.subtext }]}>7 derniers jours</Text>
          </View>

          <LineChart
            data={{
              labels: chartLabels,
              datasets: [{ data: spo2Data }],
            }}
            width={width - 80}
            height={180}
            yAxisSuffix="%"
            chartConfig={chartCfg('rgba(0, 229, 255, 1)')}
            bezier
            style={styles.chart}
          />
        </GlassCard>



        {/* ── AI Insight card ── */}
        <GlassCard style={styles.insightCard}>
          <View style={styles.insightHeader}>
            <View style={styles.insightIconBox}>
              <Ionicons name="sparkles" size={20} color="#00E5FF" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.insightTitle, { color: theme.text }]}>Analyse Système</Text>
              <Text style={[styles.insightBadge, { color: theme.subtext }]}>Cette semaine</Text>
            </View>
          </View>
          <Text style={[styles.insightText, { color: theme.subtext }]}>
            {alertCount > 0 ? (
              <>
                Le rythme cardiaque a été stable en moyenne ({avgBPM} BPM). Cependant,{' '}
                <Text style={{ color: '#FFB020', fontWeight: '700' }}>{alertCount} alerte{alertCount > 1 ? 's' : ''}</Text>
                {' '}ont été générée{alertCount > 1 ? 's' : ''} cette semaine, dont{' '}
                <Text style={{ color: '#FF3366', fontWeight: '700' }}>{fallCount} chute{fallCount > 1 ? 's' : ''}</Text>
                {' '}détectée{fallCount > 1 ? 's' : ''}. Veuillez prêter attention aux signaux et vérifier l'historique.
              </>
            ) : (
              <>
                Le rythme cardiaque a été{' '}
                <Text style={{ color: '#00E676', fontWeight: '700' }}>5% plus stable</Text>
                {' '}cette semaine par rapport à la semaine dernière.{'\n\n'}
                Aucune chute ni alerte critique détectée. Le niveau de SpO2 reste
                dans la{' '}
                <Text style={{ color: '#00E5FF', fontWeight: '700' }}>plage optimale (96–100%)</Text>.
              </>
            )}
          </Text>

          <View style={styles.insightDivider} />

          <View style={styles.insightStatsRow}>
            <View style={styles.insightStat}>
              <Text style={[styles.insightStatVal, { color: theme.text }]}>
                {alertCount > 0 ? `${alertCount}` : '7j'}
              </Text>
              <Text style={[styles.insightStatLabel, { color: theme.subtext }]}>
                {alertCount > 0 ? "Alerte(s) active(s)" : "Sans alerte critique"}
              </Text>
            </View>
            <View style={styles.insightStatSep} />
            <View style={styles.insightStat}>
              <Text style={[styles.insightStatVal, { color: theme.text }]}>100%</Text>
              <Text style={[styles.insightStatLabel, { color: theme.subtext }]}>Connectivité bracelet</Text>
            </View>
            <View style={styles.insightStatSep} />
            <View style={styles.insightStat}>
              <Text style={[styles.insightStatVal, { color: theme.text }]}>∅ {avgBPM}</Text>
              <Text style={[styles.insightStatLabel, { color: theme.subtext }]}>BPM moyen</Text>
            </View>
            </View>
          </GlassCard>
        </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

/* ── Styles ─────────────────────────────────────────────────── */
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 120,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    paddingHorizontal: 20,
  },
  emptyEmoji: {
    fontSize: 60,
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 10,
  },
  emptySubtitle: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  emptyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  emptyButtonText: {
    fontSize: 15,
    fontWeight: '700',
  },

  /* header */
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    color: '#8E9BB3',
    marginTop: 4,
  },

  /* stats grid */
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    width: (width - 52) / 2,
    padding: 16,
    alignItems: 'flex-start',
  },
  statIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 32,
  },
  statUnit: {
    fontSize: 12,
    color: '#8E9BB3',
    marginTop: 2,
  },
  statLabel: {
    fontSize: 12,
    color: '#8E9BB3',
    marginTop: 8,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  trendBadge: {
    marginTop: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  trendText: {
    fontSize: 11,
    fontWeight: '700',
  },

  /* chart card */
  chartCard: {
    marginBottom: 16,
    padding: 20,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  chartTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  chartTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  chartPeriod: {
    fontSize: 12,
    color: '#8E9BB3',
  },
  chart: {
    borderRadius: 14,
    marginLeft: -10,
  },
  normalZone: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    gap: 6,
  },
  normalDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#00E676',
  },
  normalText: {
    fontSize: 12,
    color: '#8E9BB3',
  },

  /* insight card */
  insightCard: {
    padding: 20,
  },
  insightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 14,
  },
  insightIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(0, 229, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(0, 229, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  insightTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  insightBadge: {
    fontSize: 12,
    color: '#8E9BB3',
    marginTop: 2,
  },
  insightText: {
    fontSize: 14,
    color: '#8E9BB3',
    lineHeight: 22,
  },
  insightDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.06)',
    marginVertical: 16,
  },
  insightStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  insightStat: {
    flex: 1,
    alignItems: 'center',
  },
  insightStatSep: {
    width: 1,
    height: 32,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  insightStatVal: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  insightStatLabel: {
    fontSize: 10,
    color: '#8E9BB3',
    textAlign: 'center',
    letterSpacing: 0.2,
  },
});
