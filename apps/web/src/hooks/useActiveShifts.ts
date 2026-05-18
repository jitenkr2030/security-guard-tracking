"use client";

import { db } from "@/lib/instant";
import type { Shift, ShiftStatus } from "@shared/types/shift";

interface ShiftSummary {
  active: number;
  scheduled: number;
  completed: number;
  missed: number;
}

interface EnrichedShift extends Shift {
  guardName?: string;
  guardBadgeNumber?: string;
  guardStatus?: string;
  completedCheckpoints: number;
  totalCheckpoints: number;
  patrolPercent: number;
  incidentCount: number;
}

interface UseActiveShiftsReturn {
  shifts: EnrichedShift[];
  shiftSummary: ShiftSummary;
  isLoading: boolean;
}

/**
 * Live query hook for all shifts enriched with guard info,
 * patrol progress, and incident counts.
 */
export function useActiveShifts(): UseActiveShiftsReturn {
  const { data, isLoading } = db.useQuery({
    shifts: {
      $: { order: { startTime: "desc" } },
      guard: {},
      verifications: {},
      incidents: {},
    },
  });

  const rawShifts = data?.shifts || [];

  const shifts: EnrichedShift[] = rawShifts.map((s: any) => {
    const guard = s.guard?.[0];
    const verifications = s.verifications || [];
    const incidents = s.incidents || [];

    // Count unique verified checkpoints
    const verifiedIds = new Set(verifications.map((v: any) => v.checkpointId));

    return {
      id: s.id,
      guardId: s.guardId,
      site: s.site,
      zone: s.zone,
      startTime: s.startTime,
      endTime: s.endTime,
      status: s.status,
      createdAt: s.createdAt,
      guardName: guard?.name,
      guardBadgeNumber: guard?.badgeNumber,
      guardStatus: guard?.status,
      completedCheckpoints: verifiedIds.size,
      totalCheckpoints: 0, // Will be populated by joining with checkpoint data
      patrolPercent: 0,
      incidentCount: incidents.length,
    };
  });

  const shiftSummary: ShiftSummary = {
    active: shifts.filter((s) => s.status === "active").length,
    scheduled: shifts.filter((s) => s.status === "scheduled").length,
    completed: shifts.filter((s) => s.status === "completed").length,
    missed: shifts.filter((s) => s.status === "missed").length,
  };

  return { shifts, shiftSummary, isLoading };
}
