"use client";

import { db } from "@/lib/instant";
import type { Guard } from "@shared/types/guard";
import type { Shift } from "@shared/types/shift";
import type { Incident } from "@shared/types/incident";
import type { LocationPing } from "@shared/types/location";

interface UseGuardByIdReturn {
  guard: Guard | null;
  shifts: Shift[];
  incidents: Incident[];
  locationPings: LocationPing[];
  isLoading: boolean;
}

/**
 * Live query hook for a single guard with all related data.
 * Fetches the guard profile, shifts, incidents, and recent pings.
 */
export function useGuardById(guardId: string): UseGuardByIdReturn {
  const { data, isLoading } = db.useQuery(
    guardId
      ? {
          guards: {
            $: { where: { id: guardId } },
            shifts: {
              $: { order: { startTime: "desc" } },
            },
            incidents: {
              $: { order: { createdAt: "desc" } },
            },
            locationPings: {
              $: { order: { timestamp: "desc" }, limit: 200 },
            },
          },
        }
      : null
  );

  const guard = (data?.guards?.[0] as Guard) || null;
  const shifts = (guard ? data?.guards?.[0]?.shifts : []) as Shift[];
  const incidents = (guard ? data?.guards?.[0]?.incidents : []) as Incident[];
  const locationPings = (
    guard ? data?.guards?.[0]?.locationPings : []
  ) as LocationPing[];

  return { guard, shifts, incidents, locationPings, isLoading };
}
