import type { Shift } from "@shared/types/shift";
import { formatTimestamp, formatDuration } from "@shared/utils/time";
import { SHIFT_STATUS_COLORS } from "@shared/constants";

interface ShiftCardProps {
  shift: Shift & {
    guardName?: string;
    patrolPercent?: number;
    completedCheckpoints?: number;
    totalCheckpoints?: number;
  };
}

/**
 * Shift card for the shifts list view.
 * Shows guard name, zone, time, status, and patrol progress.
 */
export default function ShiftCard({ shift }: ShiftCardProps) {
  const statusColor = SHIFT_STATUS_COLORS[shift.status] || "#7a7570";
  const duration = shift.endTime
    ? shift.endTime - shift.startTime
    : Date.now() - shift.startTime;
  const percent = shift.patrolPercent ?? 0;

  return (
    <div className="flex items-center gap-4 p-4 bg-bg-surface border border-bg-elevated rounded-card hover:border-accent/20 transition-colors">
      {/* Status Bar */}
      <div
        className="w-1 self-stretch rounded-full shrink-0"
        style={{ backgroundColor: statusColor }}
      />

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <p className="text-sm font-bold text-text-primary">
            {shift.zone}
          </p>
          <span
            className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-badge border"
            style={{ color: statusColor, borderColor: `${statusColor}40` }}
          >
            {shift.status}
          </span>
        </div>
        <p className="text-xs text-text-muted">
          {shift.guardName || "Unassigned"} · {shift.site}
        </p>
        <p className="text-xs text-text-disabled mt-1">
          {formatTimestamp(shift.startTime)} · {formatDuration(duration)}
        </p>
      </div>

      {/* Patrol Progress */}
      {shift.totalCheckpoints !== undefined && shift.totalCheckpoints > 0 && (
        <div className="w-24 shrink-0">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] text-text-muted">
              {shift.completedCheckpoints}/{shift.totalCheckpoints}
            </span>
            <span className="text-[10px] font-bold text-accent">
              {percent}%
            </span>
          </div>
          <div className="h-1.5 bg-bg-elevated rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${percent}%`,
                backgroundColor:
                  percent === 100
                    ? "#22c55e"
                    : percent >= 50
                    ? "#e8c547"
                    : "#f59e0b",
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
