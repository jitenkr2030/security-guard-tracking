export interface LocationPing {
  id: string;
  guardId: string;
  shiftId: string;
  lat: number;
  lng: number;
  accuracy?: number;
  speed?: number;
  heading?: number;
  timestamp: number;
}

/**
 * A simplified location point used for drawing trails on the map.
 */
export interface TrailPoint {
  lat: number;
  lng: number;
  timestamp: number;
}

/**
 * Device location state managed by the mobile location tracker.
 */
export interface LocationState {
  lat: number;
  lng: number;
  accuracy: number;
  speed: number | null;
  heading: number | null;
  timestamp: number;
  isTracking: boolean;
  error: string | null;
}
