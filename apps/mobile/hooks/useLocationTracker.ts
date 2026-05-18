import { useCallback, useEffect, useRef, useState } from "react";
import * as ExpoLocation from "expo-location";
import { db } from "@/lib/instant";
import {
  requestForegroundPermission,
  requestBackgroundPermission,
  TRACKING_CONFIG,
} from "@/lib/location";
import { LOCATION_PING_INTERVAL_MS } from "@shared/constants";
import type { LocationState, TrailPoint } from "@shared/types/location";

interface UseLocationTrackerReturn {
  location: { lat: number; lng: number } | null;
  trail: TrailPoint[];
  isTracking: boolean;
  error: string | null;
  startTracking: () => Promise<void>;
  stopTracking: () => Promise<void>;
}

export function useLocationTracker(
  shiftId: string | undefined
): UseLocationTrackerReturn {
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(
    null
  );
  const [trail, setTrail] = useState<TrailPoint[]>([]);
  const [isTracking, setIsTracking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const watchRef = useRef<ExpoLocation.LocationSubscription | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const guardIdRef = useRef<string | null>(null);

  // Get current guard ID from InstantDB auth
  useEffect(() => {
    const unsubscribe = db.subscribeAuth((auth) => {
      if (auth.user) {
        guardIdRef.current = auth.user.id;
      }
    });
    return () => unsubscribe();
  }, []);

  // Write a location ping to InstantDB
  const writePing = useCallback(
    async (lat: number, lng: number, accuracy?: number, speed?: number, heading?: number) => {
      if (!guardIdRef.current || !shiftId) return;

      const pingId = crypto.randomUUID();
      try {
        await db.tx.locationPings[pingId].update({
          guardId: guardIdRef.current,
          shiftId,
          lat,
          lng,
          accuracy: accuracy || undefined,
          speed: speed || undefined,
          heading: heading || undefined,
          timestamp: Date.now(),
        });

        await db.tx.locationPings[pingId].link({
          guard: guardIdRef.current,
          shift: shiftId,
        });
      } catch (err) {
        console.warn("[LocationTracker] Failed to write ping:", err);
      }
    },
    [shiftId]
  );

  const startTracking = useCallback(async () => {
    setError(null);

    // Request permissions
    const fgGranted = await requestForegroundPermission();
    if (!fgGranted) {
      setError("Foreground location permission denied.");
      return;
    }

    // Try to get background permission (non-blocking)
    await requestBackgroundPermission();

    // Get initial position
    try {
      const initial = await ExpoLocation.getCurrentPositionAsync({
        accuracy: ExpoLocation.LocationAccuracy.High,
      });
      const pos = {
        lat: initial.coords.latitude,
        lng: initial.coords.longitude,
      };
      setLocation(pos);
      setTrail([{ ...pos, timestamp: Date.now() }]);
      await writePing(pos.lat, pos.lng, initial.coords.accuracy || undefined, initial.coords.speed || undefined, initial.coords.heading || undefined);
    } catch (err: any) {
      setError("Could not get initial GPS fix: " + err.message);
    }

    // Start continuous location watching
    try {
      const subscription = await ExpoLocation.watchPositionAsync(
        {
          accuracy: TRACKING_CONFIG.accuracy,
          timeInterval: TRACKING_CONFIG.timeInterval,
          distanceInterval: TRACKING_CONFIG.distanceInterval,
        },
        (loc) => {
          const pos = {
            lat: loc.coords.latitude,
            lng: loc.coords.longitude,
          };
          setLocation(pos);
          setTrail((prev) => [...prev, { ...pos, timestamp: Date.now() }]);
        }
      );
      watchRef.current = subscription;
    } catch (err: any) {
      setError("Could not start location tracking: " + err.message);
      return;
    }

    // Start periodic ping writing
    intervalRef.current = setInterval(async () => {
      if (location) {
        await writePing(location.lat, location.lng);
      }
    }, LOCATION_PING_INTERVAL_MS);

    // Update guard status to active
    if (guardIdRef.current) {
      try {
        await db.tx.guards[guardIdRef.current].update({ status: "active" });
      } catch {}
    }

    setIsTracking(true);
  }, [shiftId, location, writePing]);

  const stopTracking = useCallback(async () => {
    // Stop watching
    if (watchRef.current) {
      watchRef.current.remove();
      watchRef.current = null;
    }

    // Stop ping interval
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    // Update guard status to idle
    if (guardIdRef.current) {
      try {
        await db.tx.guards[guardIdRef.current].update({ status: "idle" });
      } catch {}
    }

    setIsTracking(false);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (watchRef.current) watchRef.current.remove();
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  return { location, trail, isTracking, error, startTracking, stopTracking };
}
