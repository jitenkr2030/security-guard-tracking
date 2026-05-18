import { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { db } from "@/lib/instant";
import { formatTimestamp, timeAgo } from "@shared/utils/time";
import { formatCoordinates } from "@shared/utils/geo";
import {
  INCIDENT_TYPE_LABELS,
  INCIDENT_SEVERITY_COLORS,
} from "@shared/constants";

export default function IncidentDetailScreen() {
  const router = useRouter();
  const { incidentId } = useLocalSearchParams<{ incidentId: string }>();
  const [incident, setIncident] = useState<any>(null);
  const [guard, setGuard] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!incidentId) return;

    const unsubscribe = db.subscribeQuery(
      {
        incidents: {
          guard: {},
          $: { where: { id: incidentId } },
        },
      },
      (resp) => {
        if (resp.data?.incidents?.length) {
          const inc = resp.data.incidents[0];
          setIncident(inc);
          setGuard(inc.guard?.[0] || null);
        }
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [incidentId]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#e8c547" />
      </View>
    );
  }

  if (!incident) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Incident not found</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>← Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const severityColor =
    INCIDENT_SEVERITY_COLORS[incident.severity] || "#7a7570";

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
      </View>

      {/* Title & Badges */}
      <Text style={styles.title}>{incident.title}</Text>
      <View style={styles.badgeRow}>
        <View style={[styles.badge, { borderColor: severityColor }]}>
          <View style={[styles.badgeDot, { backgroundColor: severityColor }]} />
          <Text style={[styles.badgeText, { color: severityColor }]}>
            {incident.severity.toUpperCase()}
          </Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {INCIDENT_TYPE_LABELS[incident.type] || incident.type}
          </Text>
        </View>
        <View style={[styles.badge, statusBadgeStyle(incident.status)]}>
          <Text style={[styles.badgeText, { color: statusColor(incident.status) }]}>
            {incident.status.toUpperCase()}
          </Text>
        </View>
      </View>

      {/* Description */}
      {incident.description && (
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Description</Text>
          <Text style={styles.description}>{incident.description}</Text>
        </View>
      )}

      {/* Details */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Details</Text>
        <View style={styles.detailCard}>
          <View style={styles.detailRow}>
            <Text style={styles.detailKey}>Reported by</Text>
            <Text style={styles.detailVal}>
              {guard?.name || "Unknown"} ({guard?.badgeNumber || "—"})
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailKey}>Time</Text>
            <Text style={styles.detailVal}>
              {formatTimestamp(incident.createdAt)} ({timeAgo(incident.createdAt)})
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailKey}>Location</Text>
            <Text style={styles.detailVal}>
              {formatCoordinates(incident.lat, incident.lng)}
            </Text>
          </View>
        </View>
      </View>

      {/* Resolution */}
      {incident.status === "resolved" && (
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Resolution</Text>
          <View style={styles.detailCard}>
            {incident.resolvedBy && (
              <View style={styles.detailRow}>
                <Text style={styles.detailKey}>Resolved by</Text>
                <Text style={styles.detailVal}>{incident.resolvedBy}</Text>
              </View>
            )}
            {incident.resolvedAt && (
              <View style={styles.detailRow}>
                <Text style={styles.detailKey}>Resolved at</Text>
                <Text style={styles.detailVal}>
                  {formatTimestamp(incident.resolvedAt)}
                </Text>
              </View>
            )}
            {incident.resolutionNotes && (
              <View style={styles.detailRow}>
                <Text style={styles.detailKey}>Notes</Text>
                <Text style={styles.detailVal}>{incident.resolutionNotes}</Text>
              </View>
            )}
          </View>
        </View>
      )}

      {/* Photos Placeholder */}
      {incident.photoUrls && incident.photoUrls.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>
            Attachments ({incident.photoUrls.length})
          </Text>
          <View style={styles.photoGrid}>
            {incident.photoUrls.map((url: string, i: number) => (
              <View key={i} style={styles.photoPlaceholder}>
                <Text style={styles.photoText}>Photo {i + 1}</Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </ScrollView>
  );
}

function statusBadgeStyle(status: string) {
  const color = statusColor(status);
  return { borderColor: color };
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
  container: {
    flex: 1,
    backgroundColor: "#0d0d0d",
  },
  content: {
    padding: 20,
    paddingTop: 60,
    paddingBottom: 100,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#0d0d0d",
  },
  errorText: {
    color: "#7a7570",
    fontSize: 16,
    marginBottom: 16,
  },
  header: {
    marginBottom: 20,
  },
  backBtn: {
    marginTop: 16,
  },
  backText: {
    color: "#e8c547",
    fontSize: 15,
    fontWeight: "600",
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: "#f0ece4",
    letterSpacing: -0.5,
    marginBottom: 12,
  },
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 28,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#1a1a1a",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: "#2a2a2a",
  },
  badgeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  badgeText: {
    color: "#7a7570",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  section: {
    marginBottom: 24,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: "#7a7570",
    textTransform: "uppercase",
    letterSpacing: 1.5,
    marginBottom: 10,
  },
  description: {
    color: "#f0ece4",
    fontSize: 15,
    lineHeight: 22,
  },
  detailCard: {
    backgroundColor: "#1a1a1a",
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: "#2a2a2a",
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#222",
  },
  detailKey: {
    color: "#7a7570",
    fontSize: 13,
    flex: 1,
  },
  detailVal: {
    color: "#f0ece4",
    fontSize: 13,
    fontWeight: "600",
    flex: 2,
    textAlign: "right",
  },
  photoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  photoPlaceholder: {
    width: 100,
    height: 100,
    backgroundColor: "#1a1a1a",
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#2a2a2a",
  },
  photoText: {
    color: "#555",
    fontSize: 11,
  },
});
