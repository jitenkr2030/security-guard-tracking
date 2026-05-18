import { View, Text, FlatList, StyleSheet } from "react-native";
import type { Checkpoint } from "@shared/types/checkpoint";
import CheckpointCard from "./CheckpointCard";

interface CheckpointListProps {
  checkpoints: Checkpoint[];
  completedIds: Set<string>;
  currentLocation: { lat: number; lng: number } | null;
  onPress?: (checkpointId: string) => void;
}

/**
 * Scrollable list of checkpoints with completion status and distance.
 * Sorted: incomplete checkpoints first, then completed.
 */
export default function CheckpointList({
  checkpoints,
  completedIds,
  currentLocation,
  onPress,
}: CheckpointListProps) {
  // Sort: unverified first, verified last
  const sorted = [...checkpoints].sort((a, b) => {
    const aDone = completedIds.has(a.id) ? 1 : 0;
    const bDone = completedIds.has(b.id) ? 1 : 0;
    return aDone - bDone;
  });

  const completedCount = checkpoints.filter((cp) =>
    completedIds.has(cp.id)
  ).length;

  if (checkpoints.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>No checkpoints assigned</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>CHECKPOINTS</Text>
        <Text style={styles.count}>
          {completedCount}/{checkpoints.length}
        </Text>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressBar}>
        <View
          style={[
            styles.progressFill,
            {
              width: `${
                checkpoints.length > 0
                  ? (completedCount / checkpoints.length) * 100
                  : 0
              }%`,
            },
          ]}
        />
      </View>

      {/* List */}
      <FlatList
        data={sorted}
        keyExtractor={(item) => item.id}
        scrollEnabled={false}
        renderItem={({ item }) => (
          <CheckpointCard
            checkpoint={item}
            isCompleted={completedIds.has(item.id)}
            currentLocation={currentLocation}
            onPress={() => onPress?.(item.id)}
          />
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 8,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  title: {
    fontSize: 11,
    fontWeight: "700",
    color: "#7a7570",
    letterSpacing: 1.5,
  },
  count: {
    fontSize: 13,
    fontWeight: "700",
    color: "#e8c547",
  },
  progressBar: {
    height: 4,
    backgroundColor: "#2a2a2a",
    borderRadius: 2,
    marginBottom: 14,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#e8c547",
    borderRadius: 2,
  },
  separator: {
    height: 8,
  },
  empty: {
    padding: 24,
    alignItems: "center",
  },
  emptyText: {
    color: "#555",
    fontSize: 14,
  },
});
