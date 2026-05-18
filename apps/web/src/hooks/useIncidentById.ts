"use client";

import { db } from "@/lib/instant";
import type { Incident } from "@shared/types/incident";
import type { Guard } from "@shared/types/guard";

interface UseIncidentByIdReturn {
  incident: (Incident & { guardName?: string }) | null;
  guard: Guard | null;
  isLoading: boolean;
}

/**
 * Live query hook for a single incident with its reporting guard.
 */
export function useIncidentById(incidentId: string): UseIncidentByIdReturn {
  const { data, isLoading } = db.useQuery(
    incidentId
      ? {
          incidents: {
            $: { where: { id: incidentId } },
            guard: {},
          },
        }
      : null
  );

  const rawIncident = data?.incidents?.[0];
  const incident = rawIncident
    ? ({
        ...rawIncident,
        guardName: rawIncident.guard?.[0]?.name,
      } as Incident & { guardName?: string })
    : null;

  const guard = (rawIncident?.guard?.[0] as Guard) || null;

  return { incident, guard, isLoading };
}
