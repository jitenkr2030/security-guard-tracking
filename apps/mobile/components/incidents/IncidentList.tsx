import { View, Text, FlatList, TouchableOpacity, StyleSheet } from "react-native";
import type { Incident } from "@shared/types/incident";
import { INCIDENT_TYPE_LABELS, INCIDENT_SEVERITY_COLORS } from "@shared/constants";
import { timeAgo, formatTimestamp } from "@shared/utils/time";

interface IncidentListProps {
  incidents: Incident[];
  isLoading: boolean;
  onPress?: (incident: Incident) => void;
}

/**
 * Scrollable list of incidents with severity indicators,
 * type badges, and relative timestamps.
 */
export default function IncidentList({
  incidents,
  isLoading,
  onPress,
}: IncidentListProps) {
  if (isLoading) {
    return (
      <View style={styles.center}>
        <Text style={styles.loadingText}>Loading incidents...</Text>
      </View>
    );
  }

  if (incidents.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyIcon}>📋</Text>
        <Text style={styles.emptyTitle}>No incidents</Text>
        <Text style={styles.emptySub}>
          Incidents you report will appear here
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      data={incidents}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => {
        const severityColor =
          INCIDENT_SEVERITY_COLORS[item.severity] || "#7a7570";
        const typeLabel =
          INCIDENT_TYPE_LABELS[item.type] || item.type;

        return (
          <TouchableOpacity
            style={styles.card}
            onPress={() => onPress?.(item)}
            activeOpacity={0.7}
          >
            {/* Left Severity Bar */}
            <View
              style={[styles.severityBar, { backgroundColor: severityColor }]}
            />

            {/* Content */}
            <View style={styles.content}>
              <Text style={styles.title} numberOfLines={1}>
                {item.title}
              </Text>
              <View style={styles.meta}>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{typeLabel}</Text>
                </View>
                <View
                  style={[
                    styles.statusBadge,
                    { borderColor: statusColor(item.status) },
                  ]}
                >
                  <Text
                    style={[
                      styles.statusText,
                      { color: statusColor(item.status) },
                    ]}
                  >
                    {item.status}
                  </Text>
                </View>
              </View>
              <Text style={styles.time}>
                {formatTimestamp(item.createdAt, { timeOnly: true })} ·{" "}
                {timeAgo(item.createdAt)}
              </Text>
            </View>

            {/* Right Chevron */}
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
        );
      }}
    />
  );
}

function statusColor(status: string): string {
  switch (status) {
    case "open":
      return "#f59e0b";
    case "investigating":
      return "#3b82f6";
    case "resolved":
      return "#22c55e";
    case "dismissed":
      return "#6b7280";
    default:
      return "#7a7570";
  }
}

const styles = StyleSheet.create({
  list: {
    paddingHorizontal: 20,
    paddingBottom: 120,
  },
  center: {
    alignItems: "center",
    paddingTop: 60,
    paddingHorizontal: 20,
  },
  loadingText: {
    color: "#7a7570",
    fontSize: 14,
  },
  emptyIcon: {
    fontSize: 40,
    marginBottom: 12,
  },
  emptyTitle: {
    color: "#7a7570",
    fontSize: 16,
    fontWeight: "700",
  },
  emptySub: {
    color: "#555",
    fontSize: 13,
    marginTop: 4,
    textAlign: "center",
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1a1a1a",
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#2a2a2a",
    overflow: "hidden",
  },
  severityBar: {
    width: 4,
    height: "100%",
    minHeight: 60,
  },
  content: {
    flex: 1,
    padding: 14,
  },
  title: {
    color: "#f0ece4",
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 6,
  },
  meta: {
    flexDirection: "row",
    gap: 6,
    marginBottom: 4,
  },
  badge: {
    backgroundColor: "#2a2a2a",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  badgeText: {
    color: "#7a7570",
    fontSize: 10,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  statusBadge: {
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  statusText: {
    fontSize: 10,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  time: {
    color: "#555",
    fontSize: 12,
  },
  chevron: {
    color: "#333",
    fontSize: 22,
    paddingRight: 14,
    fontWeight: "300",
  },
});
