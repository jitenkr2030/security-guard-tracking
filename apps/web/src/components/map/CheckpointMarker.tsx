import type { Checkpoint } from "@shared/types/checkpoint";
import { formatCoordinates } from "@shared/utils/geo";

interface CheckpointMarkerProps {
  checkpoint: Checkpoint;
  isVerified?: boolean;
  onClick?: () => void;
}

/**
 * Checkpoint marker content for map popups and the checkpoint panel.
 */
export default function CheckpointMarker({
  checkpoint,
  isVerified = false,
  onClick,
}: CheckpointMarkerProps) {
  return (
    <div
      className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all ${
        isVerified
          ? "bg-status-active/5 border border-status-active/20"
          : "bg-bg-surface border border-bg-elevated hover:border-accent/20"
      }`}
      onClick={onClick}
    >
      {/* Icon */}
      <div
        className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${
          isVerified
            ? "bg-status-active/15 border-2 border-status-active text-status-active"
            : "bg-accent/15 border-2 border-accent text-accent"
        }`}
      >
        {isVerified ? "✓" : "📍"}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-text-primary truncate">
          {checkpoint.name}
        </p>
        <p className="text-xs text-text-muted">
          {checkpoint.zone} · {checkpoint.radius}m radius
        </p>
        <p className="text-[10px] text-text-disabled font-mono mt-0.5">
          {formatCoordinates(checkpoint.lat, checkpoint.lng)}
        </p>
      </div>

      {/* Status */}
      <span
        className={`text-[10px] font-bold uppercase tracking-wider ${
          isVerified ? "text-status-active" : "text-text-muted"
        }`}
      >
        {isVerified ? "Verified" : "Pending"}
      </span>
    </div>
  );
}
