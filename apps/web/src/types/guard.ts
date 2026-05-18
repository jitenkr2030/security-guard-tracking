import type { Guard, GuardRole, GuardStatus, GuardSummary } from "@shared/types/guard";

export type { Guard, GuardRole, GuardStatus, GuardSummary };

/**
 * Guard with its latest location ping attached.
 * Used on the live map and guard list views.
 */
export interface GuardWithLocation extends Guard {
  lastLat?: number;
  lastLng?: number;
  lastPingAt?: number;
  lastAccuracy?: number;
  isOnline: boolean;
}

/**
 * Guard with its current shift and patrol progress.
 * Used on the guard detail page.
 */
export interface GuardWithShift extends Guard {
  currentShiftId?: string;
  shiftStart?: number;
  shiftZone?: string;
  patrolPercent?: number;
  checkpointTotal?: number;
  checkpointCompleted?: number;
}

/**
 * Presence data received from InstantDB ephemeral presence.
 */
export interface GuardPresence {
  guardId: string;
  connected: boolean;
  emergency?: boolean;
  lastSeen: number;
}
