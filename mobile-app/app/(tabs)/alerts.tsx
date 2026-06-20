import { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Alert,
  RefreshControl,
  Modal,
  Linking,
} from 'react-native';
import { GlassCard } from '@/components/ui/GlassCard';
import { useHealth } from '@/context/HealthContext';
import { useCustomTheme } from '@/context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { api } from '@/services/api';

/* ──────────────────────────── (no local mock data) ──────────────────────────── */
/* ──────────────────────── severity palette ────────────────────────── */
const SEVERITY_CONFIG: Record<string, { bg: string; label: string }> = {
  CRITICAL: { bg: '#FF3366', label: 'Critique' },
  WARNING:  { bg: '#FFB020', label: 'Attention' },
  INFO:     { bg: '#00E5FF', label: 'Info' },
};

/* ──────────────────────── status palette ──────────────────────────── */
const STATUS_CONFIG: Record<string, { bg: string; text: string }> = {
  LEVEE:     { bg: 'rgba(255, 51, 102, 0.15)', text: '#FF3366' },
  EN_COURS:  { bg: 'rgba(255, 176, 32, 0.15)',  text: '#FFB020' },
  RESOLUE:   { bg: 'rgba(0, 230, 118, 0.15)',   text: '#00E676' },
  TRAITEE:   { bg: 'rgba(0, 230, 118, 0.15)',   text: '#00E676' },
  IGNOREE:   { bg: 'rgba(142, 155, 179, 0.15)', text: '#8E9BB3' },
};

/* ──────────────────────── component ──────────────────────────────── */
export default function AlertsScreen() {
  const { alerts, isLoading, refreshData, token } = useHealth();
  const { theme } = useCustomTheme();
  const [filterType, setFilterType] = useState<'recents' | 'all'>('recents');
  const [selectedAlert, setSelectedAlert] = useState<any | null>(null);
  
  const handleUpdateStatus = async (alertId: string, newStatus: string) => {
    if (!token) return;
    try {
      await api.updateAlertStatus(token, alertId, newStatus);
      await refreshData(token);
    } catch (error) {
      Alert.alert("Erreur", "Impossible de mettre à jour le statut de l'alerte.");
    }
  };

  const displayAlerts = (alerts || []).map((a: any) => {
    const timestampVal = a.timestamp || a.created_at;
    const alertType = a.alert_type || a.type || 'INCONNU';
    return {
      id: String(a.id),
      type: alertType,
      title: a.patient_name ? `${a.patient_name} - ${alertType}` : alertType,
      time: timestampVal ? new Date(timestampVal).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--',
      date: timestampVal ? new Date(timestampVal).toLocaleDateString() : '--/--/----',
      severity: a.severity || 'WARNING',
      status: a.status_alert || a.status || 'LEVEE',
      rawTimestamp: timestampVal ? new Date(timestampVal).getTime() : 0
    };
  }).sort((x: any, y: any) => y.rawTimestamp - x.rawTimestamp);

  const recentsCount = displayAlerts.filter((a: any) => a.status === 'LEVEE' || a.status === 'EN_COURS').length;
  const allCount = displayAlerts.length;

  const filteredAlerts = displayAlerts.filter((a: any) => {
    if (filterType === 'recents') {
      return a.status === 'LEVEE' || a.status === 'EN_COURS';
    }
    return true;
  });

  const renderItem = ({ item }: { item: any }) => {
    const severity = SEVERITY_CONFIG[item.severity] ?? SEVERITY_CONFIG.INFO;
    const status   = STATUS_CONFIG[item.status]     ?? STATUS_CONFIG.IGNOREE;

    return (
      <GlassCard style={styles.card}>
        <View style={styles.topRow}>
          <View style={[styles.severityBadge, { backgroundColor: severity.bg }]}>
            <Text style={styles.severityText}>{severity.label}</Text>
          </View>
          <Text style={[styles.timestamp, { color: theme.subtext }]}>
            {item.date}, {item.time}
          </Text>
        </View>

        <Text style={[styles.alertTitle, { color: theme.text }]}>{item.title}</Text>

        <Text style={[styles.alertType, { color: theme.subtext }]}>{item.type.replace(/_/g, ' ')}</Text>

        <View style={styles.bottomRow}>
          <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
            <Text style={[styles.statusText, { color: status.text }]}>
              {item.status}
            </Text>
          </View>
          <TouchableOpacity 
            activeOpacity={0.7}
            onPress={() => setSelectedAlert(item)}
          >
            <Text style={[styles.detailLink, { color: theme.accentColor }]}>Voir détails →</Text>
          </TouchableOpacity>
        </View>
      </GlassCard>
    );
  };

  const EmptyState = () => (
    <View style={styles.emptyContainer}>
      <Ionicons 
        name={filterType === 'recents' ? "checkmark-circle-outline" : "notifications-off-outline"} 
        size={48} 
        color={theme.subtext} 
        style={{ marginBottom: 16 }} 
      />
      <Text style={[styles.emptyTitle, { color: theme.text }]}>
        {filterType === 'recents' ? 'Aucune alerte active' : 'Aucune alerte'}
      </Text>
      <Text style={[styles.emptySubtitle, { color: theme.subtext }]}>
        {filterType === 'recents' 
          ? 'Toutes les alertes ont été résolues ou traitées.' 
          : 'L\'historique des alertes est vide.'}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} />
      <View style={styles.header}>
        <View style={styles.headerTitleRow}>
          <Ionicons name="alert-circle-outline" size={28} color={theme.text} />
          <Text style={[styles.headerTitle, { color: theme.text }]}>Alertes</Text>
        </View>
        <Text style={[styles.headerSubtitle, { color: theme.subtext }]}>Notifications critiques</Text>
      </View>

      {/* Sélecteur d'onglets (Segmented Control) */}
      <View style={[styles.tabBar, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => setFilterType('recents')}
          style={[
            styles.tabButton,
            filterType === 'recents' && { 
              backgroundColor: theme.accentColor || '#00E5FF',
              shadowColor: theme.accentColor || '#00E5FF',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 4,
            }
          ]}
        >
          <Text
            style={[
              styles.tabText,
              { color: filterType === 'recents' ? '#FFFFFF' : theme.subtext }
            ]}
          >
            Récentes ({recentsCount})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => setFilterType('all')}
          style={[
            styles.tabButton,
            filterType === 'all' && { 
              backgroundColor: theme.accentColor || '#00E5FF',
              shadowColor: theme.accentColor || '#00E5FF',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 4,
            }
          ]}
        >
          <Text
            style={[
              styles.tabText,
              { color: filterType === 'all' ? '#FFFFFF' : theme.subtext }
            ]}
          >
            Toutes ({allCount})
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredAlerts}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        style={styles.flatList}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={<EmptyState />}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => refreshData(token)}
            tintColor={theme.accentColor || '#00E5FF'}
          />
        }
      />

      {/* Modal de Détails Personnalisé */}
      <Modal
        visible={selectedAlert !== null}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setSelectedAlert(null)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setSelectedAlert(null)}
        >
          <View 
            style={[
              styles.modalContent, 
              { 
                backgroundColor: theme.surface, 
                borderColor: theme.glassBorder,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 10 },
                shadowOpacity: theme.isDark ? 0.5 : 0.1,
                shadowRadius: 20,
              }
            ]}
          >
            {/* Header */}
            <View style={styles.modalHeader}>
              <Ionicons 
                name="alert-circle" 
                size={32} 
                color={selectedAlert ? (SEVERITY_CONFIG[selectedAlert.severity]?.bg || theme.accentColor) : theme.accentColor} 
              />
              <Text style={[styles.modalTitle, { color: theme.text }]}>Détails de l'Alerte</Text>
            </View>

            {selectedAlert && (
              <View style={styles.modalBody}>
                {/* Titre/Patient */}
                <Text style={[styles.modalPatient, { color: theme.text }]}>{selectedAlert.title}</Text>

                {/* Détail Type */}
                <View style={styles.detailRow}>
                  <Ionicons name="information-circle-outline" size={20} color={theme.subtext} />
                  <Text style={[styles.detailLabel, { color: theme.subtext }]}>Type :</Text>
                  <Text style={[styles.detailValue, { color: theme.text }]}>
                    {selectedAlert.type.replace(/_/g, ' ')}
                  </Text>
                </View>

                {/* Détail Date & Heure */}
                <View style={styles.detailRow}>
                  <Ionicons name="time-outline" size={20} color={theme.subtext} />
                  <Text style={[styles.detailLabel, { color: theme.subtext }]}>Date & Heure :</Text>
                  <Text style={[styles.detailValue, { color: theme.text }]}>
                    {selectedAlert.date} à {selectedAlert.time}
                  </Text>
                </View>

                {/* Détail Sévérité */}
                <View style={styles.detailRow}>
                  <Ionicons name="warning-outline" size={20} color={theme.subtext} />
                  <Text style={[styles.detailLabel, { color: theme.subtext }]}>Sévérité :</Text>
                  <View style={[styles.miniSeverityBadge, { backgroundColor: SEVERITY_CONFIG[selectedAlert.severity]?.bg || theme.accentColor }]}>
                    <Text style={styles.miniSeverityText}>
                      {SEVERITY_CONFIG[selectedAlert.severity]?.label || selectedAlert.severity}
                    </Text>
                  </View>
                </View>

                {/* Détail Statut */}
                <View style={styles.detailRow}>
                  <Ionicons name="stats-chart-outline" size={20} color={theme.subtext} />
                  <Text style={[styles.detailLabel, { color: theme.subtext }]}>Statut :</Text>
                  <View style={[styles.miniStatusBadge, { backgroundColor: STATUS_CONFIG[selectedAlert.status]?.bg || 'rgba(0,0,0,0.05)' }]}>
                    <Text style={[styles.miniStatusText, { color: STATUS_CONFIG[selectedAlert.status]?.text || theme.text }]}>
                      {selectedAlert.status}
                    </Text>
                  </View>
                </View>
              </View>
            )}

            {/* Actions */}
            {selectedAlert && (
              <View style={styles.modalActions}>
                {selectedAlert.severity === 'CRITICAL' && (
                  <TouchableOpacity
                    activeOpacity={0.8}
                    style={[styles.actionButton, { backgroundColor: '#FF3366' }]}
                    onPress={() => {
                      Linking.openURL('tel:18').catch(() => 
                        Alert.alert("Erreur", "Impossible de lancer l'appel téléphonique.")
                      );
                    }}
                  >
                    <Ionicons name="call" size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
                    <Text style={styles.actionButtonText}>Appeler les Secours (18)</Text>
                  </TouchableOpacity>
                )}

                {selectedAlert.status !== 'RESOLUE' && (
                  <>
                    <TouchableOpacity
                      activeOpacity={0.8}
                      style={[styles.actionButton, { backgroundColor: '#FFB020' }]}
                      onPress={async () => {
                        await handleUpdateStatus(selectedAlert.id, 'EN_COURS');
                        setSelectedAlert(null);
                      }}
                    >
                      <Ionicons name="play-outline" size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
                      <Text style={styles.actionButtonText}>Prendre en charge</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      activeOpacity={0.8}
                      style={[styles.actionButton, { backgroundColor: '#00E676' }]}
                      onPress={async () => {
                        await handleUpdateStatus(selectedAlert.id, 'RESOLUE');
                        setSelectedAlert(null);
                      }}
                    >
                      <Ionicons name="checkmark-done-outline" size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
                      <Text style={styles.actionButtonText}>Résoudre l'alerte</Text>
                    </TouchableOpacity>
                  </>
                )}

                <TouchableOpacity
                  activeOpacity={0.8}
                  style={[styles.closeButton, { borderColor: theme.border }]}
                  onPress={() => setSelectedAlert(null)}
                >
                  <Text style={[styles.closeButtonText, { color: theme.subtext }]}>Fermer</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

/* ──────────────────────────── styles ─────────────────────────────── */
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0A0E17',
  },

  flatList: {
    flex: 1,
  },

  /* header */
  header: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 20,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 30,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#8E9BB3',
    marginTop: 4,
  },

  /* list */
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 120,
  },

  /* card */
  card: {
    marginBottom: 16,
  },

  /* top row */
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  severityBadge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  severityText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFFFFF',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  timestamp: {
    fontSize: 12,
    color: '#8E9BB3',
  },

  /* body */
  alertTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  alertType: {
    fontSize: 13,
    fontWeight: '600',
    color: '#8E9BB3',
    marginBottom: 16,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },

  /* bottom row */
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusBadge: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  detailLink: {
    fontSize: 13,
    fontWeight: '600',
    color: '#00E5FF',
  },

  /* tabs */
  tabBar: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 16,
    padding: 4,
    borderRadius: 14,
    borderWidth: 1,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '700',
  },

  /* empty state */
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 100,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#8E9BB3',
  },

  /* Modal Styles */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(5, 7, 12, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    width: '100%',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    alignItems: 'stretch',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  modalBody: {
    marginBottom: 28,
  },
  modalPatient: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 20,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    gap: 10,
  },
  detailLabel: {
    fontSize: 14,
    fontWeight: '600',
    width: 110,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '700',
    flex: 1,
  },
  miniSeverityBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  miniSeverityText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFFFFF',
    textTransform: 'uppercase',
  },
  miniStatusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  miniStatusText: {
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  modalActions: {
    flexDirection: 'column',
    gap: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 14,
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  closeButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 4,
  },
  closeButtonText: {
    fontSize: 15,
    fontWeight: '700',
  },
});
