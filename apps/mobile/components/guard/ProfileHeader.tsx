import { View, Text, StyleSheet } from "react-native";
import type { Guard } from "@shared/types/guard";
import { GUARD_STATUS_COLORS } from "@shared/constants";

interface ProfileHeaderProps {
  guard: Guard | null;
}

/**
 * Guard profile header with avatar placeholder, name,
 * badge number, role, and live status indicator.
 */
export default function ProfileHeader({ guard }: ProfileHeaderProps) {
  if (!guard) {
    return (
      <View style={styles.container}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>?</Text>
        </View>
        <Text style={styles.name}>Loading...</Text>
      </View>
    );
  }

  const statusColor = GUARD_STATUS_COLORS[guard.status] || "#7a7570";
  const initials = guard.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <View style={styles.container}>
      {/* Avatar */}
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{initials}</Text>
        <View
          style={[
            styles.statusRing,
            { borderColor: statusColor },
          ]}
        />
      </View>

      {/* Info */}
      <Text style={styles.name}>{guard.name}</Text>
      <Text style={styles.badge}>Badge #{guard.badgeNumber}</Text>

      {/* Role & Status */}
      <View style={styles.badgeRow}>
        <View style={styles.roleBadge}>
          <Text style={styles.roleText}>
            {guard.role.charAt(0).toUpperCase() + guard.role.slice(1)}
          </Text>
        </View>
        <View style={[styles.statusBadge, { borderColor: statusColor }]}>
          <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
          <Text style={[styles.statusText, { color: statusColor }]}>
            {guard.status.charAt(0).toUpperCase() + guard.status.slice(1)}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    marginBottom: 28,
    paddingTop: 10,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#2a2a2a",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 14,
    position: "relative",
  },
  avatarText: {
    color: "#e8c547",
    fontSize: 28,
    fontWeight: "800",
  },
  statusRing: {
    position: "absolute",
    inset: -3,
    borderRadius: 43,
    borderWidth: 3,
  },
  name: {
    fontSize: 24,
    fontWeight: "800",
    color: "#f0ece4",
    letterSpacing: -0.5,
  },
  badge: {
    fontSize: 13,
    color: "#7a7570",
    marginTop: 2,
    marginBottom: 12,
  },
  badgeRow: {
    flexDirection: "row",
    gap: 8,
  },
  roleBadge: {
    backgroundColor: "#2a2a2a",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  roleText: {
    color: "#f0ece4",
    fontSize: 12,
    fontWeight: "700",
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "700",
  },
});
