const EARTH_RADIUS_METERS = 6371000;

/**
 * Haversine distance between two GPS coordinates in meters.
 * Shared implementation for the web dashboard.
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
 * Calculate bearing from point A to point B in degrees (0–360).
 */
export function bearing(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const toDeg = (rad: number) => (rad * 180) / Math.PI;
  const dLng = toRad(lng2 - lng1);
  const y = Math.sin(dLng) * Math.cos(toRad(lat2));
  const x =
    Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
    Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(dLng);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

/**
 * Format GPS coordinates for display.
 */
export function formatCoordinates(lat: number, lng: number): string {
  const latDir = lat >= 0 ? "N" : "S";
  const lngDir = lng >= 0 ? "E" : "W";
  return `${Math.abs(lat).toFixed(4)}°${latDir}, ${Math.abs(lng).toFixed(4)}°${lngDir}`;
}

/**
 * Generate GeoJSON coordinates for a geofence circle polygon.
 * Returns an array of [lng, lat] pairs forming a circle.
 */
export function geofenceCircleGeoJSON(
  centerLng: number,
  centerLat: number,
  radiusMeters: number,
  points: number = 64
): [number, number][] {
  const coords: [number, number][] = [];
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const toDeg = (rad: number) => (rad * 180) / Math.PI;
  const distanceRatio = radiusMeters / EARTH_RADIUS_METERS;

  for (let i = 0; i <= points; i++) {
    const angle = (i / points) * 2 * Math.PI;
    const lat = toDeg(
      Math.asin(
        Math.sin(toRad(centerLat)) * Math.cos(distanceRatio) +
          Math.cos(toRad(centerLat)) *
            Math.sin(distanceRatio) *
            Math.cos(angle)
      )
    );
    const lng =
      centerLng +
      toDeg(
        Math.atan2(
          Math.sin(angle) * Math.sin(distanceRatio) * Math.cos(toRad(centerLat)),
          Math.cos(distanceRatio) - Math.sin(toRad(centerLat)) * Math.sin(toRad(lat))
        )
      );
    coords.push([lng, lat]);
  }

  return coords;
}
