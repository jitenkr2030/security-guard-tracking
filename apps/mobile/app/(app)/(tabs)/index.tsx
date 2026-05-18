import { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
} from "react-native";
import { useRouter } from "expo-router";
import { db } from "@/lib/instant";
import { useMyShift } from "@/hooks/useMyShift";
import { useMyIncidents } from "@/hooks/useMyIncidents";
import { usePresence } from "@/hooks/usePresence";
import { formatTimestamp, formatDuration, timeAgo } from "@shared/utils/time";
import ShiftCard from "@/components/guard/ShiftCard";

export default function HomeScreen() {
  const router = useRouter();
  const { currentGuard, shift, isLoading: shiftLoading } = useMyShift();
  const { recentIncidents, incidentCount } = useMyIncidents();
  const [refreshing, setRefreshing] = useState(false);

  // Report presence to supervisors
  usePresence(currentGuard?.id);

  const onRefresh = async () => {
    setRefreshing(true);
    // InstantDB live queries refresh automatically,
    // but we simulate a brief pull-to-refresh feedback
    setTimeout(() => setRefreshing(false), 800);
  };

  const shiftDuration = shift?.startTime
    ? formatDuration(Date.now() - shift.startTime)
    : null;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor="#e8c547"
        />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello,</Text>
          <Text style={styles.name}>{currentGuard?.name || "Guard"}</Text>
        </View>
        <View style={[styles.statusDot, shift ? styles.statusActive : styles.statusOffline]} />
      </View>

      {/* Active Shift Card */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Current Shift</Text>
        {shift ? (
          <ShiftCard shift={shift} duration={shiftDuration} />
        ) : (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No active shift</Text>
            <Text style={styles.emptySubtext}>
              Contact your supervisor for assignment
            </Text>
          </View>
        )}
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => router.push("/(app)/(tabs)/patrol")}
          >
            <Text style={styles.actionIcon}>🗺️</Text>
            <Text style={styles.actionLabel}>Patrol Map</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => router.push("/(app)/(tabs)/incidents/new")}
          >
            <Text style={styles.actionIcon}>⚠️</Text>
            <Text style={styles.actionLabel}>Report Incident</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionCard, styles.sosCard]}
            onPress={() => router.push("/(app)/(tabs)/patrol")}
          >
            <Text style={styles.actionIcon}>🆘</Text>
            <Text style={[styles.actionLabel, styles.sosLabel]}>SOS</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => router.push("/(app)/(tabs)/profile")}
          >
            <Text style={styles.actionIcon}>👤</Text>
            <Text style={styles.actionLabel}>My Profile</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Recent Incidents */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Incidents</Text>
          <TouchableOpacity
            onPress={() => router.push("/(app)/(tabs)/incidents")}
          >
            <Text style={styles.seeAll}>See All</Text>
          </TouchableOpacity>
        </View>
        {recentIncidents.length > 0 ? (
          recentIncidents.slice(0, 3).map((incident) => (
            <View key={incident.id} style={styles.incidentRow}>
              <View style={styles.incidentInfo}>
                <Text style={styles.incidentTitle}>{incident.title}</Text>
                <Text style={styles.incidentMeta}>
                  {incident.type.toUpperCase()} · {timeAgo(incident.createdAt)}
                </Text>
              </View>
              <View
                style={[
                  styles.severityDot,
                  {
                    backgroundColor:
                      incident.severity === "critical"
                        ? "#ef4444"
                        : incident.severity === "high"
                        ? "#f97316"
                        : incident.severity === "medium"
                        ? "#f59e0b"
                        : "#22c55e",
                  },
                ]}
              />
            </View>
          ))
        ) : (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No incidents reported</Text>
          </View>
        )}
      </View>

      {/* Stats */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>This Shift</Text>
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{shiftDuration || "—"}</Text>
            <Text style={styles.statLabel}>Duration</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{incidentCount}</Text>
            <Text style={styles.statLabel}>Incidents</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0d0d0d",
  },
  content: {
    padding: 20,
    paddingTop: 60,
    paddingBottom: 100,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 32,
  },
  greeting: {
    fontSize: 14,
    color: "#7a7570",
    textTransform: "uppercase",
    letterSpacing: 2,
  },
  name: {
    fontSize: 28,
    fontWeight: "800",
    color: "#f0ece4",
    letterSpacing: -0.5,
    marginTop: 2,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  statusActive: {
    backgroundColor: "#22c55e",
  },
  statusOffline: {
    backgroundColor: "#6b7280",
  },
  section: {
    marginBottom: 28,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: "#7a7570",
    textTransform: "uppercase",
    letterSpacing: 2,
    marginBottom: 14,
  },
  seeAll: {
    fontSize: 13,
    color: "#e8c547",
    fontWeight: "600",
  },
  emptyCard: {
    backgroundColor: "#1a1a1a",
    borderRadius: 14,
    padding: 24,
    borderWidth: 1,
    borderColor: "#2a2a2a",
    alignItems: "center",
  },
  emptyText: {
    color: "#7a7570",
    fontSize: 15,
    fontWeight: "600",
  },
  emptySubtext: {
    color: "#555",
    fontSize: 13,
    marginTop: 4,
  },
  actionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  actionCard: {
    backgroundColor: "#1a1a1a",
    borderRadius: 14,
    padding: 20,
    width: "47%",
    borderWidth: 1,
    borderColor: "#2a2a2a",
    alignItems: "center",
    gap: 8,
  },
  sosCard: {
    borderColor: "#5a1a1a",
    backgroundColor: "#1a0d0d",
  },
  actionIcon: {
    fontSize: 28,
  },
  actionLabel: {
    color: "#f0ece4",
    fontSize: 13,
    fontWeight: "600",
  },
  sosLabel: {
    color: "#ef4444",
    fontWeight: "800",
  },
  incidentRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#1a1a1a",
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#2a2a2a",
  },
  incidentInfo: {
    flex: 1,
  },
  incidentTitle: {
    color: "#f0ece4",
    fontSize: 14,
    fontWeight: "600",
  },
  incidentMeta: {
    color: "#7a7570",
    fontSize: 12,
    marginTop: 2,
  },
  severityDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginLeft: 12,
  },
  statsRow: {
    flexDirection: "row",
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#1a1a1a",
    borderRadius: 14,
    padding: 20,
    borderWidth: 1,
    borderColor: "#2a2a2a",
    alignItems: "center",
  },
  statValue: {
    color: "#e8c547",
    fontSize: 22,
    fontWeight: "800",
  },
  statLabel: {
    color: "#7a7570",
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginTop: 4,
  },
});
