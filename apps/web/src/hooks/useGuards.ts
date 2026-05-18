"use client";

import { db } from "@/lib/instant";
import type { Guard } from "@shared/types/guard";

interface UseGuardsReturn {
  guards: (Guard & { lastPingAt?: number; lastLat?: number; lastLng?: number })[];
  isLoading: boolean;
}

/**
 * Live query hook for all guards.
 * Enriches each guard with the latest location ping data.
 */
export function useGuards(): UseGuardsReturn {
  const { data, isLoading, error } = db.useQuery({
    guards: {
      locationPings: {
        $: { order: { timestamp: "desc" }, limit: 1 },
      },
    },
  });

  const guards = (data?.guards || []).map((guard: any) => {
    const lastPing = guard.locationPings?.[0];
    return {
      ...guard,
      lastPingAt: lastPing?.timestamp,
      lastLat: lastPing?.lat,
      lastLng: lastPing?.lng,
    };
  }) as (Guard & { lastPingAt?: number; lastLat?: number; lastLng?: number })[];

  return { guards, isLoading };
}
