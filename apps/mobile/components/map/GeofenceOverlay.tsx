import { Circle } from "react-native-maps";
import type { Checkpoint } from "@shared/types/checkpoint";

interface GeofenceOverlayProps {
  checkpoints: Checkpoint[];
  completedIds: Set<string>;
}

/**
 * Draws geofence circles on the map for each checkpoint.
 * Completed checkpoints are green, pending are gold.
 * Circles are semi-transparent so the map remains readable.
 */
export default function GeofenceOverlay({
  checkpoints,
  completedIds,
}: GeofenceOverlayProps) {
  return (
    <>
      {checkpoints.map((cp) => {
        const isCompleted = completedIds.has(cp.id);

        return (
          <Circle
            key={`geofence-${cp.id}`}
            center={{ latitude: cp.lat, longitude: cp.lng }}
            radius={cp.radius}
            fillColor={
              isCompleted
                ? "rgba(34, 197, 94, 0.08)"
                : "rgba(232, 197, 71, 0.08)"
            }
            strokeColor={
              isCompleted
                ? "rgba(34, 197, 94, 0.35)"
                : "rgba(232, 197, 71, 0.25)"
            }
            strokeWidth={isCompleted ? 2 : 1}
          />
        );
      })}
    </>
  );
}
