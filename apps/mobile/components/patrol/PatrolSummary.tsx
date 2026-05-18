import { View, Text, StyleSheet } from "react-native";
import { formatDuration, formatTimestamp } from "@shared/utils/time";
import { trailDistance } from "@/lib/geofence";
import type { TrailPoint } from "@shared/types/location";
import type { Checkpoint } from "@shared/types/checkpoint";

interface PatrolSummaryProps {
  startTime: number;
  endTime?: number;
  trail: TrailPoint[];
  checkpoints: Checkpoint[];
  completedIds: Set<string>;
  incidentCount: number;
}

/**
 * Summary card shown at the end of a shift or on the profile history.
 * Displays total time, distance walked, checkpoints completed, and incidents.
 */
export default function PatrolSummary({
  startTime,
  endTime,
  trail,
  checkpoints,
  completedIds,
  incidentCount,
}: PatrolSummaryProps) {
  const duration = endTime ? endTime - startTime : Date.now() - startTime;
  const distance = trailDistance(trail);
  const completedCount = checkpoints.filter((cp) =>
    completedIds.has(cp.id)
  ).length;
  const completionPercent =
    checkpoints.length > 0
      ? Math.round((completedCount / checkpoints.length) * 100)
      : 0;

  // Format distance
  const formattedDistance =
    distance >= 1000
      ? `${(distance / 1000).toFixed(1)} km`
      : `${Math.round(distance)} m`;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>PATROL SUMMARY</Text>

      <View style={styles.grid}>
        {/* Duration */}
        <View style={styles.stat}>
          <Text style={styles.statValue}>{formatDuration(duration)}</Text>
          <Text style={styles.statLabel}>Duration</Text>
        </View>

        {/* Distance */}
        <View style={styles.stat}>
          <Text style={styles.statValue}>{formattedDistance}</Text>
          <Text style={styles.statLabel}>Distance</Text>
        </View>

        {/* Checkpoints */}
        <View style={styles.stat}>
          <Text style={styles.statValue}>
            {completedCount}/{checkpoints.length}
          </Text>
          <Text style={styles.statLabel}>Checkpoints</Text>
        </View>

        {/* Incidents */}
        <View style={styles.stat}>
          <Text style={styles.statValue}>{incidentCount}</Text>
          <Text style={styles.statLabel}>Incidents</Text>
        </View>
      </View>

      {/* Completion Bar */}
      <View style={styles.barSection}>
        <View style={styles.barHeader}>
          <Text style={styles.barLabel}>Completion</Text>
          <Text style={styles.barPercent}>{completionPercent}%</Text>
        </View>
        <View style={styles.barTrack}>
          <View
            style={[
              styles.barFill,
              {
                width: `${completionPercent}%`,
                backgroundColor:
                  completionPercent === 100
                    ? "#22c55e"
                    : completionPercent >= 50
                    ? "#e8c547"
                    : "#f59e0b",
              },
            ]}
          />
        </View>
      </View>

      {/* Time Range */}
      <Text style={styles.timeRange}>
        {formatTimestamp(startTime)} —{" "}
        {endTime ? formatTimestamp(endTime) : "Ongoing"}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#1a1a1a",
    borderRadius: 16,
    padding: 22,
    borderWidth: 1,
    borderColor: "#2a2a2a",
  },
  title: {
    fontSize: 11,
    fontWeight: "700",
    color: "#7a7570",
    letterSpacing: 2,
    marginBottom: 18,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 20,
  },
  stat: {
    width: "46%",
    backgroundColor: "#0d0d0d",
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
  },
  statValue: {
    fontSize: 20,
    fontWeight: "800",
    color: "#e8c547",
  },
  statLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: "#7a7570",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginTop: 4,
  },
  barSection: {
    marginBottom: 16,
  },
  barHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  barLabel: {
    fontSize: 12,
    color: "#7a7570",
  },
  barPercent: {
    fontSize: 12,
    fontWeight: "700",
    color: "#f0ece4",
  },
  barTrack: {
    height: 6,
    backgroundColor: "#2a2a2a",
    borderRadius: 3,
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: 3,
  },
  timeRange: {
    fontSize: 12,
    color: "#555",
    textAlign: "center",
  },
});
