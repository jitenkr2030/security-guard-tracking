import { useCallback, useEffect, useState } from "react";
import { db } from "@/lib/instant";
import type { Checkpoint } from "@shared/types/checkpoint";
import type { LocationPing } from "@shared/types/location";

interface UseMyCheckpointsReturn {
  checkpoints: Checkpoint[];
  completedIds: Set<string>;
  isLoading: boolean;
  verifyCheckpoint: (
    checkpointId: string,
    method: "auto-geofence" | "manual-scan" | "nfc",
    location: { lat: number; lng: number } | null
  ) => Promise<void>;
}

export function useMyCheckpoints(
  shiftId: string | undefined
): UseMyCheckpointsReturn {
  const [checkpoints, setCheckpoints] = useState<Checkpoint[]>([]);
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [guardId, setGuardId] = useState<string | null>(null);

  // Get current guard ID
  useEffect(() => {
    const unsubscribe = db.subscribeAuth((auth) => {
      if (auth.user) {
        setGuardId(auth.user.id);
      }
    });
    return () => unsubscribe();
  }, []);

  // Subscribe to all active checkpoints
  useEffect(() => {
    const unsubscribe = db.subscribeQuery(
      { checkpoints: { $: { where: { active: true } } } },
      (resp) => {
        if (resp.data?.checkpoints) {
          setCheckpoints(resp.data.checkpoints as Checkpoint[]);
        }
        setIsLoading(false);
      }
    );
    return () => unsubscribe();
  }, []);

  // Subscribe to completed verifications for this shift
  useEffect(() => {
    if (!shiftId || !guardId) return;

    const unsubscribe = db.subscribeQuery(
      {
        checkpointVerifications: {
          $: {
            where: {
              shiftId,
              guardId,
            },
          },
        },
      },
      (resp) => {
        if (resp.data?.checkpointVerifications) {
          const ids = new Set(
            resp.data.checkpointVerifications.map(
              (v: any) => v.checkpointId as string
            )
          );
          setCompletedIds(ids);
        }
      }
    );

    return () => unsubscribe();
  }, [shiftId, guardId]);

  // Verify a checkpoint
  const verifyCheckpoint = useCallback(
    async (
      checkpointId: string,
      method: "auto-geofence" | "manual-scan" | "nfc",
      location: { lat: number; lng: number } | null
    ) => {
      if (!guardId || !shiftId || !location) return;

      // Prevent duplicate verification
      if (completedIds.has(checkpointId)) return;

      const verificationId = crypto.randomUUID();
      try {
        await db.tx.checkpointVerifications[verificationId].update({
          checkpointId,
          guardId,
          shiftId,
          verifiedAt: Date.now(),
          method,
          lat: location.lat,
          lng: location.lng,
        });

        await db.tx.checkpointVerifications[verificationId].link({
          checkpoint: checkpointId,
          guard: guardId,
          shift: shiftId,
        });
      } catch (err) {
        console.warn("[useMyCheckpoints] Verification failed:", err);
      }
    },
    [guardId, shiftId, completedIds]
  );

  return { checkpoints, completedIds, isLoading, verifyCheckpoint };
}
