export type ShiftStatus = "scheduled" | "active" | "completed" | "missed";

export interface Shift {
  id: string;
  guardId: string;
  site: string;
  zone: string;
  startTime: number;
  endTime?: number;
  status: ShiftStatus;
  createdAt: number;
}

/**
 * Computed patrol progress for a shift — not stored, derived at runtime.
 */
export interface PatrolProgress {
  shiftId: string;
  guardId: string;
  totalCheckpoints: number;
  completedCheckpoints: number;
  missedCheckpoints: number;
  completionPercent: number;
  startedAt?: number;
  lastCheckpointAt?: number;
}
