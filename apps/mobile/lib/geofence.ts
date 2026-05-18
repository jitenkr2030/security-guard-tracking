import type { Checkpoint } from "@shared/types/checkpoint";
import type { LocationPing } from "@shared/types/location";

const EARTH_RADIUS_METERS = 6371000;

/**
 * Haversine distance between two GPS points in meters.
 * Duplicated here for hot-path usage without cross-package import overhead.
 */
export function haversineDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_METERS * c;
}

/**
 * Check if a point is inside a geofence circle.
 */
export function isInsideGeofence(
  pointLat: number,
  pointLng: number,
  centerLat: number,
  centerLng: number,
  radiusMeters: number
): boolean {
  return (
    haversineDistance(pointLat, pointLng, centerLat, centerLng) <= radiusMeters
  );
}

/**
 * Given the guard's current location and a list of checkpoints,
 * return the IDs of all checkpoints whose geofence the guard is inside.
 */
export function findEnteredCheckpoints(
  location: { lat: number; lng: number },
  checkpoints: Checkpoint[]
): string[] {
  return checkpoints
    .filter((cp) =>
      isInsideGeofence(location.lat, location.lng, cp.lat, cp.lng, cp.radius)
    )
    .map((cp) => cp.id);
}

/**
 * Find the nearest checkpoint and its distance.
 */
export function findNearestCheckpoint(
  location: { lat: number; lng: number },
  checkpoints: Checkpoint[]
): { checkpoint: Checkpoint; distance: number } | null {
  if (checkpoints.length === 0) return null;

  let nearest = checkpoints[0];
  let minDist = haversineDistance(
    location.lat,
    location.lng,
    nearest.lat,
    nearest.lng
  );

  for (let i = 1; i < checkpoints.length; i++) {
    const cp = checkpoints[i];
    const dist = haversineDistance(
      location.lat,
      location.lng,
      cp.lat,
      cp.lng
    );
    if (dist < minDist) {
      minDist = dist;
      nearest = cp;
    }
  }

  return { checkpoint: nearest, distance: minDist };
}

/**
 * Build a trail (ordered array of points) from a list of location pings.
 */
export function buildTrail(pings: LocationPing[]): {
  lat: number;
  lng: number;
  timestamp: number;
}[] {
  return pings
    .slice()
    .sort((a, b) => a.timestamp - b.timestamp)
    .map((p) => ({ lat: p.lat, lng: p.lng, timestamp: p.timestamp }));
}

/**
 * Calculate total distance of a trail in meters.
 */
export function trailDistance(
  points: { lat: number; lng: number }[]
): number {
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    total += haversineDistance(
      points[i - 1].lat,
      points[i - 1].lng,
      points[i].lat,
      points[i].lng
    );
  }
  return total;
}
