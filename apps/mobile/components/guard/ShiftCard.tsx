import { View, Text, StyleSheet } from "react-native";
import type { Shift } from "@shared/types/shift";
import { formatTimestamp } from "@shared/utils/time";
import { SHIFT_STATUS_COLORS } from "@shared/constants";

interface ShiftCardProps {
  shift: Shift;
  duration?: string | null;
}

/**
 * Card displaying the current or upcoming shift details.
 * Shows zone, start time, duration, and status badge.
 */
export default function ShiftCard({ shift, duration }: ShiftCardProps) {
  const statusColor = SHIFT_STATUS_COLORS[shift.status] || "#7a7570";

  return (
    <View style={styles.card}>
      {/* Status Badge */}
      <View style={styles.header}>
        <View style={[styles.statusBadge, { borderColor: statusColor }]}>
          <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
          <Text style={[styles.statusText, { color: statusColor }]}>
            {shift.status.toUpperCase()}
          </Text>
        </View>
      </View>

      {/* Zone & Site */}
      <Text style={styles.zone}>{shift.zone}</Text>
      <Text style={styles.site}>{shift.site}</Text>

      {/* Stats Row */}
      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <Text style={styles.statLabel}>STARTED</Text>
          <Text style={styles.statValue}>
            {formatTimestamp(shift.startTime, { timeOnly: true })}
          </Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Text style={styles.statLabel}>DURATION</Text>
          <Text style={styles.statValue}>{duration || "—"}</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Text style={styles.statLabel}>DATE</Text>
          <Text style={styles.statValue}>
            {formatTimestamp(shift.startTime, { dateOnly: true })}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#1a1a1a",
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: "#2a2a2a",
  },
  header: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginBottom: 8,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
  },
  zone: {
    fontSize: 22,
    fontWeight: "800",
    color: "#f0ece4",
    marginBottom: 2,
  },
  site: {
    fontSize: 13,
    color: "#7a7570",
    marginBottom: 18,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  stat: {
    flex: 1,
    alignItems: "center",
  },
  statLabel: {
    fontSize: 9,
    fontWeight: "700",
    color: "#555",
    letterSpacing: 1,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 14,
    fontWeight: "700",
    color: "#e8c547",
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: "#2a2a2a",
  },
});
