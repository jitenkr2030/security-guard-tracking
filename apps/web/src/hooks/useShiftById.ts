"use client";

import { db } from "@/lib/instant";
import type { Guard } from "@shared/types/guard";
import type { Shift } from "@shared/types/shift";
import type { Checkpoint, CheckpointVerification } from "@shared/types/checkpoint";
import type { Incident } from "@shared/types/incident";
import type { LocationPing } from "@shared/types/location";

interface UseShiftByIdReturn {
  shift: Shift | null;
  guard: Guard | null;
  checkpoints: Checkpoint[];
  verifications: CheckpointVerification[];
  incidents: Incident[];
  locationPings: LocationPing[];
  isLoading: boolean;
}

/**
 * Live query hook for a single shift with all related data.
 * Fetches the shift, guard, checkpoints, verifications, incidents, and pings.
 */
export function useShiftById(shiftId: string): UseShiftByIdReturn {
  const { data, isLoading } = db.useQuery(
    shiftId
      ? {
          shifts: {
            $: { where: { id: shiftId } },
            guard: {},
            verifications: {},
            incidents: {
              $: { order: { createdAt: "desc" } },
            },
            locationPings: {
              $: { order: { timestamp: "asc" } },
            },
          },
          checkpoints: {
            $: { where: { active: true } },
          },
        }
      : null
  );

  const shift = (data?.shifts?.[0] as Shift) || null;
  const guard = (shift ? data?.shifts?.[0]?.guard?.[0] : null) as Guard | null;
  const checkpoints = (data?.checkpoints || []) as Checkpoint[];
  const verifications = (
    shift ? data?.shifts?.[0]?.verifications || [] : []
  ) as CheckpointVerification[];
  const incidents = (
    shift ? data?.shifts?.[0]?.incidents || [] : []
  ) as Incident[];
  const locationPings = (
    shift ? data?.shifts?.[0]?.locationPings || [] : []
  ) as LocationPing[];

  return { shift, guard, checkpoints, verifications, incidents, locationPings, isLoading };
}
