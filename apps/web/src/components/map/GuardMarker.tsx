import type { Guard } from "@shared/types/guard";
import { GUARD_STATUS_COLORS } from "@shared/constants";
import { timeAgo } from "@shared/utils/time";

interface GuardMarkerProps {
  guard: Guard;
  isSelected?: boolean;
  onClick?: () => void;
}

/**
 * Guard marker popup content rendered as React.
 * Used inside map popups and the side panel.
 */
export default function GuardMarker({
  guard,
  isSelected,
  onClick,
}: GuardMarkerProps) {
  const statusColor = GUARD_STATUS_COLORS[guard.status] || "#7a7570";
  const initials = guard.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div
      className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all ${
        isSelected
          ? "bg-accent/10 border border-accent/30"
          : "bg-bg-surface border border-bg-elevated hover:border-bg-elevated/80"
      }`}
      onClick={onClick}
    >
      {/* Avatar */}
      <div
        className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shrink-0"
        style={{
          backgroundColor: `${statusColor}15`,
          border: `2px solid ${statusColor}`,
          color: statusColor,
        }}
      >
        {initials}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-text-primary truncate">
          {guard.name}
        </p>
        <p className="text-xs text-text-muted">
          #{guard.badgeNumber} · {guard.zone || "Unassigned"}
        </p>
      </div>

      {/* Status */}
      <div className="flex items-center gap-1.5">
        <div
          className="w-2 h-2 rounded-full"
          style={{ backgroundColor: statusColor }}
        />
        <span
          className="text-[10px] font-bold uppercase tracking-wider"
          style={{ color: statusColor }}
        >
          {guard.status}
        </span>
      </div>
    </div>
  );
}
