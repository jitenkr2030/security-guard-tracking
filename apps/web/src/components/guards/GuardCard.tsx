import type { Guard } from "@shared/types/guard";
import GuardStatusBadge from "./GuardStatusBadge";
import { timeAgo } from "@shared/utils/time";

interface GuardCardProps {
  guard: Guard & { lastPingAt?: number };
  onClick?: () => void;
}

/**
 * Guard card for the guard list view.
 * Shows avatar, name, badge, zone, status, and last ping.
 */
export default function GuardCard({ guard, onClick }: GuardCardProps) {
  const initials = guard.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div
      className="flex items-center gap-4 p-4 bg-bg-surface border border-bg-elevated rounded-card hover:border-accent/20 transition-colors cursor-pointer"
      onClick={onClick}
    >
      {/* Avatar */}
      <div className="w-12 h-12 rounded-full bg-bg-elevated flex items-center justify-center text-sm font-bold text-accent shrink-0">
        {initials}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-sm font-bold text-text-primary truncate">
            {guard.name}
          </p>
          <GuardStatusBadge status={guard.status} />
        </div>
        <p className="text-xs text-text-muted mt-0.5">
          #{guard.badgeNumber} · {guard.role.charAt(0).toUpperCase() + guard.role.slice(1)}
        </p>
        {guard.zone && (
          <p className="text-xs text-text-disabled mt-0.5">
            Zone: {guard.zone}
          </p>
        )}
      </div>

      {/* Last Ping */}
      <div className="text-right shrink-0">
        <p className="text-xs text-text-muted">
          {guard.lastPingAt ? timeAgo(guard.lastPingAt) : "No data"}
        </p>
      </div>
    </div>
  );
}
