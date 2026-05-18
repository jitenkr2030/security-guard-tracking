import type { TrailPoint } from "@shared/types/location";
import { formatDuration, timeAgo } from "@shared/utils/time";

interface GuardTrailProps {
  guardName: string;
  points: TrailPoint[];
}

/**
 * Guard trail summary panel showing distance, duration,
 * and point count for the selected guard's patrol path.
 * The actual polyline rendering is handled by LiveMap.
 */
export default function GuardTrail({ guardName, points }: GuardTrailProps) {
  if (points.length === 0) {
    return (
      <div className="bg-bg-surface border border-bg-elevated rounded-card p-4">
        <p className="text-text-muted text-sm text-center">
          No trail data for {guardName}
        </p>
      </div>
    );
  }

  // Calculate total distance
  let totalMeters = 0;
  for (let i = 1; i < points.length; i++) {
    const R = 6371000;
    const dLat = ((points[i].lat - points[i - 1].lat) * Math.PI) / 180;
    const dLng = ((points[i].lng - points[i - 1].lng) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((points[i - 1].lat * Math.PI) / 180) *
        Math.cos((points[i].lat * Math.PI) / 180) *
        Math.sin(dLng / 2) ** 2;
    totalMeters += R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  const distance =
    totalMeters >= 1000
      ? `${(totalMeters / 1000).toFixed(1)} km`
      : `${Math.round(totalMeters)} m`;

  const firstPoint = points[0];
  const lastPoint = points[points.length - 1];
  const duration = lastPoint.timestamp - firstPoint.timestamp;

  return (
    <div className="bg-bg-surface border border-bg-elevated rounded-card p-4">
      <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider mb-3">
        Trail — {guardName}
      </h3>
      <div className="grid grid-cols-3 gap-3">
        <div className="text-center">
          <p className="text-lg font-extrabold text-accent">{distance}</p>
          <p className="text-[10px] text-text-muted uppercase tracking-wider">
            Distance
          </p>
        </div>
        <div className="text-center">
          <p className="text-lg font-extrabold text-accent">
            {formatDuration(duration)}
          </p>
          <p className="text-[10px] text-text-muted uppercase tracking-wider">
            Duration
          </p>
        </div>
        <div className="text-center">
          <p className="text-lg font-extrabold text-accent">{points.length}</p>
          <p className="text-[10px] text-text-muted uppercase tracking-wider">
            Points
          </p>
        </div>
      </div>
      <p className="text-[10px] text-text-disabled mt-3 text-center">
        Last update: {timeAgo(lastPoint.timestamp)}
      </p>
    </div>
  );
}
