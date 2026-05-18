import type { Checkpoint } from "@shared/types/checkpoint";
import { formatCoordinates } from "@shared/utils/geo";

interface GeofenceCircleProps {
  checkpoint: Checkpoint;
  isVerified?: boolean;
}

/**
 * Geofence circle info panel — not the actual map rendering
 * (that is handled by GeoJSON in LiveMap).
 * This component shows checkpoint details when hovering or selecting.
 */
export default function GeofenceCircle({
  checkpoint,
  isVerified = false,
}: GeofenceCircleProps) {
  return (
    <div className="bg-bg-surface/95 backdrop-blur-sm border border-bg-elevated rounded-card p-4 min-w-[200px]">
      <div className="flex items-center gap-2 mb-2">
        <div
          className={`w-3 h-3 rounded-full ${
            isVerified ? "bg-status-active" : "bg-accent"
          }`}
        />
        <h3 className="text-sm font-bold text-text-primary">
          {checkpoint.name}
        </h3>
      </div>
      <div className="space-y-1.5 text-xs">
        <div className="flex justify-between">
          <span className="text-text-muted">Zone</span>
          <span className="text-text-primary">{checkpoint.zone}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-text-muted">Radius</span>
          <span className="text-text-primary">{checkpoint.radius}m</span>
        </div>
        <div className="flex justify-between">
          <span className="text-text-muted">Location</span>
          <span className="text-text-primary font-mono">
            {formatCoordinates(checkpoint.lat, checkpoint.lng)}
          </span>
        </div>
        {checkpoint.scheduleWindow && (
          <div className="flex justify-between">
            <span className="text-text-muted">Window</span>
            <span className="text-text-primary">
              {checkpoint.scheduleWindow}min
            </span>
          </div>
        )}
        <div className="flex justify-between">
          <span className="text-text-muted">Status</span>
          <span
            className={`font-bold ${
              isVerified ? "text-status-active" : "text-text-muted"
            }`}
          >
            {isVerified ? "Verified" : "Pending"}
          </span>
        </div>
      </div>
    </div>
  );
}
