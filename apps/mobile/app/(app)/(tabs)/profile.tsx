import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { db } from "@/lib/instant";
import { useMyShift } from "@/hooks/useMyShift";
import { useMyIncidents } from "@/hooks/useMyIncidents";
import { formatTimestamp, formatDuration } from "@shared/utils/time";
import ProfileHeader from "@/components/guard/ProfileHeader";
import ScheduleCalendar from "@/components/guard/ScheduleCalendar";

export default function ProfileScreen() {
  const router = useRouter();
  const { currentGuard, shifts } = useMyShift();
  const { incidentCount } = useMyIncidents();
  const [activeTab, setActiveTab] = useState<"info" | "schedule" | "history">("info");

  const handleSignOut = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          await db.auth.signOut();
          router.replace("/(auth)/login");
        },
      },
    ]);
  };

  const completedShifts = shifts?.filter((s) => s.status === "completed") || [];
  const totalHours = completedShifts.reduce((acc, s) => {
    if (s.endTime) return acc + (s.endTime - s.startTime);
    return acc;
  }, 0);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Profile Header */}
      <ProfileHeader guard={currentGuard} />

      {/* Stats Row */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{completedShifts.length}</Text>
          <Text style={styles.statLabel}>Shifts</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{formatDuration(totalHours)}</Text>
          <Text style={styles.statLabel}>Total Hours</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{incidentCount}</Text>
          <Text style={styles.statLabel}>Incidents</Text>
        </View>
      </View>

      {/* Tab Bar */}
      <View style={styles.tabBar}>
        {(["info", "schedule", "history"] as const).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text
              style={[styles.tabText, activeTab === tab && styles.tabTextActive]}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Info Tab */}
      {activeTab === "info" && currentGuard && (
        <View style={styles.section}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Badge Number</Text>
            <Text style={styles.infoValue}>{currentGuard.badgeNumber}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Email</Text>
            <Text style={styles.infoValue}>{currentGuard.email}</Text>
          </View>
          {currentGuard.phone && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Phone</Text>
              <Text style={styles.infoValue}>{currentGuard.phone}</Text>
            </View>
          )}
          {currentGuard.site && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Assigned Site</Text>
              <Text style={styles.infoValue}>{currentGuard.site}</Text>
            </View>
          )}
          {currentGuard.zone && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Zone</Text>
              <Text style={styles.infoValue}>{currentGuard.zone}</Text>
            </View>
          )}
          {currentGuard.licenseNumber && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>License #</Text>
              <Text style={styles.infoValue}>{currentGuard.licenseNumber}</Text>
            </View>
          )}
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Role</Text>
            <Text style={styles.infoValue}>
              {currentGuard.role.charAt(0).toUpperCase() +
                currentGuard.role.slice(1)}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Member Since</Text>
            <Text style={styles.infoValue}>
              {formatTimestamp(currentGuard.createdAt, { dateOnly: true })}
            </Text>
          </View>
        </View>
      )}

      {/* Schedule Tab */}
      {activeTab === "schedule" && (
        <View style={styles.section}>
          <ScheduleCalendar shifts={shifts || []} />
        </View>
      )}

      {/* History Tab */}
      {activeTab === "history" && (
        <View style={styles.section}>
          {completedShifts.length > 0 ? (
            completedShifts.map((s) => (
              <View key={s.id} style={styles.historyRow}>
                <View>
                  <Text style={styles.historyDate}>
                    {formatTimestamp(s.startTime, { dateOnly: true })}
                  </Text>
                  <Text style={styles.historyMeta}>
                    {s.site} — {s.zone}
                  </Text>
                </View>
                <Text style={styles.historyDuration}>
                  {s.endTime
                    ? formatDuration(s.endTime - s.startTime)
                    : "—"}
                </Text>
              </View>
            ))
          ) : (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>No completed shifts yet</Text>
            </View>
          )}
        </View>
      )}

      {/* Sign Out */}
      <TouchableOpacity style={styles.signOutBtn} onPress={handleSignOut}>
        <Text style={styles.signOutText}>Sign Out</Text>
      </TouchableOpacity>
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
    paddingBottom: 120,
  },
  statsRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 28,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#1a1a1a",
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: "#2a2a2a",
    alignItems: "center",
  },
  statValue: {
    color: "#e8c547",
    fontSize: 20,
    fontWeight: "800",
  },
  statLabel: {
    color: "#7a7570",
    fontSize: 10,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginTop: 4,
  },
  tabBar: {
    flexDirection: "row",
    backgroundColor: "#1a1a1a",
    borderRadius: 12,
    padding: 4,
    marginBottom: 20,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 10,
  },
  tabActive: {
    backgroundColor: "#2a2a2a",
  },
  tabText: {
    color: "#7a7570",
    fontSize: 13,
    fontWeight: "600",
  },
  tabTextActive: {
    color: "#f0ece4",
  },
  section: {
    marginBottom: 24,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#1a1a1a",
  },
  infoLabel: {
    color: "#7a7570",
    fontSize: 14,
  },
  infoValue: {
    color: "#f0ece4",
    fontSize: 14,
    fontWeight: "600",
  },
  historyRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#1a1a1a",
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#2a2a2a",
  },
  historyDate: {
    color: "#f0ece4",
    fontSize: 14,
    fontWeight: "600",
  },
  historyMeta: {
    color: "#7a7570",
    fontSize: 12,
    marginTop: 2,
  },
  historyDuration: {
    color: "#e8c547",
    fontSize: 14,
    fontWeight: "700",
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
    fontSize: 14,
  },
  signOutBtn: {
    backgroundColor: "#2a1010",
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 12,
    borderWidth: 1,
    borderColor: "#5a1a1a",
  },
  signOutText: {
    color: "#f87171",
    fontSize: 15,
    fontWeight: "700",
  },
});
