import { useEffect, useRef } from "react";
import { db } from "@/lib/instant";

/**
 * Publishes ephemeral presence data for the current guard
 * so that supervisor dashboards can show who is online,
 * their last known status, and approximate location.
 *
 * Presence is published every 15 seconds and automatically
 * expires when the device disconnects.
 */
export function usePresence(guardId: string | undefined): void {
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!guardId) return;

    const publishPresence = async () => {
      try {
        await db.publishPresence(guardId, {
          guardId,
          connected: true,
          lastSeen: Date.now(),
        });
      } catch {
        // Silently fail — presence is best-effort
      }
    }

    // Publish immediately
    publishPresence();

    // Then publish every 15 seconds
    intervalRef.current = setInterval(publishPresence, 15000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [guardId]);
}
