import { View, Text, StyleSheet } from "react-native";
import { Marker } from "react-native-maps";
import type { Checkpoint, CheckpointWithStatus } from "@shared/types/checkpoint";

interface CheckpointPinsProps {
  checkpoints: Checkpoint[];
  completedIds: Set<string>;
  onPress?: (checkpointId: string) => void;
}

/**
 * Renders checkpoint markers on the map.
 * Completed checkpoints get a green indicator;
 * pending ones get a gold indicator with the checkpoint name.
 */
export default function CheckpointPins({
  checkpoints,
  completedIds,
  onPress,
}: CheckpointPinsProps) {
  return (
    <>
      {checkpoints.map((cp) => {
        const isCompleted = completedIds.has(cp.id);

        return (
          <Marker
            key={cp.id}
            coordinate={{ latitude: cp.lat, longitude: cp.lng }}
            anchor={{ x: 0.5, y: 1 }}
            onPress={() => onPress?.(cp.id)}
          >
            <View style={styles.container}>
              {/* Label */}
              <View
                style={[
                  styles.label,
                  isCompleted ? styles.labelDone : styles.labelPending,
                ]}
              >
                <Text
                  style={[
                    styles.labelText,
                    isCompleted && styles.labelTextDone,
                  ]}
                  numberOfLines={1}
                >
                  {cp.name}
                </Text>
              </View>
              {/* Pin */}
              <View
                style={[
                  styles.pin,
                  isCompleted ? styles.pinDone : styles.pinPending,
                ]}
              >
                <Text style={styles.pinIcon}>
                  {isCompleted ? "✓" : "●"}
                </Text>
              </View>
              {/* Arrow */}
              <View
                style={[
                  styles.arrow,
                  isCompleted ? styles.arrowDone : styles.arrowPending,
                ]}
              />
            </View>
          </Marker>
        );
      })}
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
  },
  label: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginBottom: 2,
    maxWidth: 120,
  },
  labelPending: {
    backgroundColor: "rgba(232, 197, 71, 0.9)",
  },
  labelDone: {
    backgroundColor: "rgba(34, 197, 94, 0.9)",
  },
  labelText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#0d0d0d",
  },
  labelTextDone: {
    color: "#0d0d0d",
  },
  pin: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  pinPending: {
    backgroundColor: "#e8c547",
    borderWidth: 2,
    borderColor: "#0d0d0d",
  },
  pinDone: {
    backgroundColor: "#22c55e",
    borderWidth: 2,
    borderColor: "#0d0d0d",
  },
  pinIcon: {
    fontSize: 12,
    fontWeight: "900",
    color: "#0d0d0d",
  },
  arrow: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 8,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
  },
  arrowPending: {
    borderTopColor: "#e8c547",
  },
  arrowDone: {
    borderTopColor: "#22c55e",
  },
});
