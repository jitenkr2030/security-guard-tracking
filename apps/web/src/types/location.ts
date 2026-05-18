import type { LocationPing, TrailPoint, LocationState } from "@shared/types/location";

export type { LocationPing, TrailPoint, LocationState };

/**
 * Guard location enriched with guard metadata.
 * Used to render guard markers on the live map.
 */
export interface GuardLocation {
  guardId: string;
  guardName: string;
  guardBadge: string;
  guardStatus: string;
  lat: number;
  lng: number;
  accuracy?: number;
  speed?: number;
  heading?: number;
  timestamp: number;
}

/**
 * A trail associated with a specific guard.
 * Used to draw polylines on the live map.
 */
export interface GuardTrail {
  guardId: string;
  guardName: string;
  points: TrailPoint[];
}
