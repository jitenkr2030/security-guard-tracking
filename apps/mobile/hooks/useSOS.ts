import { useCallback, useEffect, useRef, useState } from "react";
import { db } from "@/lib/instant";
import { SOS_COOLDOWN_MS } from "@shared/constants";
import {
  buildSOSNotification,
} from "@/lib/notification";

interface UseSOSReturn {
  sosActive: boolean;
  sosCooldown: boolean;
  triggerSOS: () => Promise<void>;
}

/**
 * Emergency SOS hook. When triggered:
 * 1. Updates the guard's status to "emergency"
 * 2. Creates a critical incident record
 * 3. Publishes an emergency presence event
 * 4. Enforces a cooldown to prevent accidental double-taps
 */
export function useSOS(
  guardId: string | undefined,
  shiftId: string | undefined
): UseSOSReturn {
  const [sosActive, setSosActive] = useState(false);
  const [sosCooldown, setSosCooldown] = useState(false);
  const cooldownTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (cooldownTimerRef.current) clearTimeout(cooldownTimerRef.current);
    };
  }, []);

  const triggerSOS = useCallback(async () => {
    if (!guardId || !shiftId || sosCooldown) return;

    setSosActive(true);
    setSosCooldown(true);

    try {
      // 1. Update guard status to emergency
      await db.tx.guards[guardId].update({ status: "emergency" });

      // 2. Create a critical incident record
      const incidentId = crypto.randomUUID();
      await db.tx.incidents[incidentId].update({
        guardId,
        shiftId,
        type: "other",
        severity: "critical",
        title: "EMERGENCY SOS ACTIVATED",
        description: "Guard activated the emergency SOS button.",
        lat: 0, // Will be updated by location tracker
        lng: 0,
        status: "open",
        createdAt: Date.now(),
      });

      await db.tx.incidents[incidentId].link({
        guard: guardId,
        shift: shiftId,
      });

      // 3. Publish emergency presence
      await db.publishPresence(guardId, {
        guardId,
        connected: true,
        emergency: true,
        lastSeen: Date.now(),
      });
    } catch (err) {
      console.warn("[useSOS] Failed to trigger SOS:", err);
    }

    // Cooldown timer
    cooldownTimerRef.current = setTimeout(() => {
      setSosCooldown(false);
    }, SOS_COOLDOWN_MS);
  }, [guardId, shiftId, sosCooldown]);

  return { sosActive, sosCooldown, triggerSOS };
}
