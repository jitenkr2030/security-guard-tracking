"use client";

import { db } from "@/lib/instant";
import type { Incident, IncidentStatus } from "@shared/types/incident";

interface IncidentSummary {
  total: number;
  open: number;
  investigating: number;
  resolved: number;
  dismissed: number;
  critical: number;
  high: number;
  todayCount: number;
}

interface UseIncidentsOptions {
  status?: IncidentStatus;
  limit?: number;
}

interface UseIncidentsReturn {
  incidents: (Incident & { guardName?: string })[];
  incidentSummary: IncidentSummary;
  isLoading: boolean;
}

/**
 * Live query hook for incidents with optional status filter.
 * Enriches each incident with the reporting guard's name.
 * Returns a summary of incident counts by status and severity.
 */
export function useIncidents(options?: UseIncidentsOptions): UseIncidentsReturn {
  const whereClause: Record<string, any> = {};
  if (options?.status) {
    whereClause.status = options.status;
  }

  const { data, isLoading } = db.useQuery({
    incidents: {
      $: {
        where: Object.keys(whereClause).length > 0 ? whereClause : undefined,
        order: { createdAt: "desc" },
        limit: options?.limit,
      },
      guard: {},
    },
  });

  const rawIncidents = data?.incidents || [];

  const incidents = rawIncidents.map((inc: any) => ({
    ...inc,
    guardName: inc.guard?.[0]?.name,
  })) as (Incident & { guardName?: string })[];

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayTimestamp = todayStart.getTime();

  const incidentSummary: IncidentSummary = {
    total: incidents.length,
    open: incidents.filter((i) => i.status === "open").length,
    investigating: incidents.filter((i) => i.status === "investigating").length,
    resolved: incidents.filter((i) => i.status === "resolved").length,
    dismissed: incidents.filter((i) => i.status === "dismissed").length,
    critical: incidents.filter((i) => i.severity === "critical").length,
    high: incidents.filter((i) => i.severity === "high").length,
    todayCount: incidents.filter((i) => i.createdAt >= todayTimestamp).length,
  };

  return { incidents, incidentSummary, isLoading };
}
