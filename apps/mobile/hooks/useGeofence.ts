import { useEffect, useRef } from "react";
import type { Checkpoint } from "@shared/types/checkpoint";
import { isInsideGeofence } from "@/lib/geofence";
import { GEOFENCE_CHECK_INTERVAL_MS } from "@shared/constants";

interface UseGeofenceOptions {
  location: { lat: number; lng: number } | null;
  checkpoints: Checkpoint[];
  completedIds: Set<string>;
  onEnter: (checkpointId: string) => void;
  onExit?: (checkpointId: string) => void;
}

/**
 * Monitors the guard's location against checkpoint geofences.
 * Fires onEnter when the guard enters a checkpoint's radius
 * and optionally onExit when they leave.
 *
 * Only fires onEnter once per checkpoint (skips already completed ones).
 */
export function useGeofence({
  location,
  checkpoints,
  completedIds,
  onEnter,
  onExit,
}: UseGeofenceOptions): void {
  // Track which geofences the guard is currently inside
  const insideRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!location) return;

    const currentInside = new Set<string>();

    for (const cp of checkpoints) {
      if (!cp.active) continue;

      const isInside = isInsideGeofence(
        location.lat,
        location.lng,
        cp.lat,
        cp.lng,
        cp.radius
      );

      if (isInside) {
        currentInside.add(cp.id);

        // Guard just entered this geofence and hasn't verified it yet
        if (!insideRef.current.has(cp.id) && !completedIds.has(cp.id)) {
          onEnter(cp.id);
        }
      }
    }

    // Check for exits
    if (onExit) {
      for (const prevId of insideRef.current) {
        if (!currentInside.has(prevId)) {
          onExit(prevId);
        }
      }
    }

    insideRef.current = currentInside;
  }, [location?.lat, location?.lng, checkpoints, completedIds, onEnter, onExit]);
}
