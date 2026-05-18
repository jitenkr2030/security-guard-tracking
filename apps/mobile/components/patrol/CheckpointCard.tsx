import { useMemo } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import type { Checkpoint } from "@shared/types/checkpoint";
import { haversineDistance } from "@/lib/geofence";

interface CheckpointCardProps {
  checkpoint: Checkpoint;
  isCompleted: boolean;
  currentLocation: { lat: number; lng: number } | null;
  onPress?: () => void;
}

/**
 * Displays a single checkpoint with its name, zone, distance,
 * and completion status. Tapping navigates to the verify screen.
 */
export default function CheckpointCard({
  checkpoint,
  isCompleted,
  currentLocation,
  onPress,
}: CheckpointCardProps) {
  const distance = useMemo(() => {
    if (!currentLocation) return null;
    return Math.round(
      haversineDistance(
        currentLocation.lat,
        currentLocation.lng,
        checkpoint.lat,
        checkpoint.lng
      )
    );
  }, [currentLocation?.lat, currentLocation?.lng, checkpoint.lat, checkpoint.lng]);

  const isInRange = distance !== null && distance <= checkpoint.radius;

  return (
    <TouchableOpacity
      style={[styles.card, isCompleted && styles.cardDone]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {/* Status Indicator */}
      <View style={[styles.indicator, isCompleted && styles.indicatorDone]}>
        <Text style={styles.indicatorIcon}>{isCompleted ? "✓" : "○"}</Text>
      </View>

      {/* Info */}
      <View style={styles.info}>
        <Text
          style={[styles.name, isCompleted && styles.nameDone]}
          numberOfLines={1}
        >
          {checkpoint.name}
        </Text>
        <Text style={styles.zone}>{checkpoint.zone}</Text>
      </View>

      {/* Distance */}
      <View style={styles.distanceContainer}>
        {distance !== null ? (
          <>
            <Text
              style={[
                styles.distance,
                isInRange && styles.distanceInRange,
                isCompleted && styles.distanceDone,
              ]}
            >
              {distance}m
            </Text>
            {isInRange && !isCompleted && (
              <Text style={styles.rangeLabel}>IN RANGE</Text>
            )}
          </>
        ) : (
          <Text style={styles.distanceNa}>—</Text>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1a1a1a",
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: "#2a2a2a",
  },
  cardDone: {
    borderColor: "#1a3a1a",
    backgroundColor: "#111a11",
  },
  indicator: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#2a2a2a",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  indicatorDone: {
    backgroundColor: "#0a2a0a",
  },
  indicatorIcon: {
    fontSize: 14,
    fontWeight: "800",
    color: "#7a7570",
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 14,
    fontWeight: "700",
    color: "#f0ece4",
  },
  nameDone: {
    color: "#7a7570",
    textDecorationLine: "line-through",
  },
  zone: {
    fontSize: 12,
    color: "#555",
    marginTop: 2,
  },
  distanceContainer: {
    alignItems: "flex-end",
    minWidth: 60,
  },
  distance: {
    fontSize: 14,
    fontWeight: "700",
    color: "#7a7570",
  },
  distanceInRange: {
    color: "#e8c547",
  },
  distanceDone: {
    color: "#22c55e",
  },
  distanceNa: {
    fontSize: 14,
    color: "#333",
  },
  rangeLabel: {
    fontSize: 9,
    fontWeight: "800",
    color: "#e8c547",
    letterSpacing: 1,
    marginTop: 2,
  },
});
