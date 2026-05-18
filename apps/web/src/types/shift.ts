import type { Shift, ShiftStatus, PatrolProgress } from "@shared/types/shift";

export type { Shift, ShiftStatus, PatrolProgress };

/**
 * Shift enriched with guard info and patrol progress.
 * Used on the shift list and detail pages.
 */
export interface ShiftWithDetails extends Shift {
  guardName?: string;
  guardBadgeNumber?: string;
  guardStatus?: string;
  completedCheckpoints: number;
  totalCheckpoints: number;
  patrolPercent: number;
  incidentCount: number;
  lastLat?: number;
  lastLng?: number;
  lastPingAt?: number;
}

/**
 * Shift summary for the overview dashboard.
 */
export interface ShiftSummary {
  active: number;
  scheduled: number;
  completed: number;
  missed: number;
}
