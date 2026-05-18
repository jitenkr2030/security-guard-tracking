import type { Shift } from "@shared/types/shift";
import type { CheckpointVerification } from "@shared/types/checkpoint";
import type { Incident } from "@shared/types/incident";
import { formatTimestamp, timeAgo } from "@shared/utils/time";

interface ShiftTimelineProps {
  shift: Shift;
  verifications: CheckpointVerification[];
  incidents: Incident[];
}

interface TimelineEvent {
  time: number;
  type: "start" | "checkpoint" | "incident" | "end";
  label: string;
  detail?: string;
  color: string;
}

/**
 * Vertical timeline showing key events during a shift:
 * start, checkpoint verifications, incidents, and end.
 */
export default function ShiftTimeline({
  shift,
  verifications,
  incidents,
}: ShiftTimelineProps) {
  const events: TimelineEvent[] = [];

  // Shift start
  events.push({
    time: shift.startTime,
    type: "start",
    label: "Shift Started",
    detail: shift.zone,
    color: "#22c55e",
  });

  // Checkpoint verifications
  verifications.forEach((v) => {
    events.push({
      time: v.verifiedAt,
      type: "checkpoint",
      label: `Checkpoint Verified`,
      detail: `${v.method} · ${timeAgo(v.verifiedAt)}`,
      color: "#e8c547",
    });
  });

  // Incidents
  incidents.forEach((inc) => {
    events.push({
      time: inc.createdAt,
      type: "incident",
      label: inc.title,
      detail: `${inc.severity.toUpperCase()} · ${inc.type}`,
      color:
        inc.severity === "critical"
          ? "#ef4444"
          : inc.severity === "high"
          ? "#f97316"
          : inc.severity === "medium"
          ? "#f59e0b"
          : "#22c55e",
    });
  });

  // Shift end
  if (shift.endTime) {
    events.push({
      time: shift.endTime,
      type: "end",
      label: "Shift Ended",
      color: "#6b7280",
    });
  }

  // Sort by time
  events.sort((a, b) => a.time - b.time);

  const icons: Record<string, string> = {
    start: "▶",
    checkpoint: "📍",
    incident: "⚠",
    end: "■",
  };

  return (
    <div className="bg-bg-surface border border-bg-elevated rounded-card overflow-hidden">
      <div className="px-5 py-4 border-b border-bg-elevated">
        <h2 className="font-display font-bold text-text-primary">
          Timeline
        </h2>
      </div>
      <div className="p-5">
        {events.length === 0 ? (
          <p className="text-text-muted text-sm text-center py-4">
            No events recorded
          </p>
        ) : (
          <div className="relative">
            {/* Vertical Line */}
            <div className="absolute left-[15px] top-3 bottom-3 w-px bg-bg-elevated" />

            <div className="space-y-4">
              {events.map((event, i) => (
                <div key={i} className="flex items-start gap-3 relative">
                  {/* Icon */}
                  <div
                    className="w-[30px] h-[30px] rounded-full flex items-center justify-center text-xs shrink-0 z-10"
                    style={{
                      backgroundColor: `${event.color}15`,
                      border: `2px solid ${event.color}`,
                    }}
                  >
                    {icons[event.type]}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0 pt-0.5">
                    <p className="text-sm font-semibold text-text-primary">
                      {event.label}
                    </p>
                    {event.detail && (
                      <p className="text-xs text-text-muted mt-0.5">
                        {event.detail}
                      </p>
                    )}
                  </div>

                  {/* Time */}
                  <span className="text-[10px] text-text-disabled font-mono shrink-0 pt-1">
                    {formatTimestamp(event.time, { timeOnly: true })}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
