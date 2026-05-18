import mapboxgl from "mapbox-gl";

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || "";

if (MAPBOX_TOKEN) {
  mapboxgl.accessToken = MAPBOX_TOKEN;
}

/**
 * Dark map style optimised for the security dashboard.
 * Uses Mapbox's dark-v11 style with custom label colours.
 */
export const DARK_STYLE = "mapbox://styles/mapbox/dark-v11";

/**
 * Default map configuration for the control room dashboard.
 */
export const DEFAULT_MAP_OPTIONS: Partial<mapboxgl.MapboxOptions> = {
  style: DARK_STYLE,
  center: [-122.4194, 37.7749], // San Francisco default
  zoom: 15,
  pitch: 0,
  bearing: 0,
  antialias: true,
  attributionControl: false,
  logoPosition: "bottom-right",
};

/**
 * Create a Mapbox map instance attached to a container element.
 */
export function createMap(container: HTMLElement): mapboxgl.Map {
  const map = new mapboxgl.Map({
    container,
    ...DEFAULT_MAP_OPTIONS,
  });

  // Add navigation controls
  map.addControl(
    new mapboxgl.NavigationControl({ showCompass: true, showZoom: true }),
    "bottom-right"
  );

  return map;
}

/**
 * Animate the map to a specific position with smooth transition.
 */
export function flyTo(
  map: mapboxgl.Map,
  lng: number,
  lat: number,
  zoom?: number
): void {
  map.flyTo({
    center: [lng, lat],
    zoom: zoom || map.getZoom(),
    essential: true,
    duration: 1000,
  });
}

/**
 * Fit the map bounds to include all given coordinates.
 */
export function fitToCoordinates(
  map: mapboxgl.Map,
  coordinates: [number, number][],
  padding: number = 50
): void {
  if (coordinates.length === 0) return;
  if (coordinates.length === 1) {
    flyTo(map, coordinates[0][0], coordinates[0][1], 16);
    return;
  }

  const bounds = new mapboxgl.LngLatBounds();
  coordinates.forEach((coord) => bounds.extend(coord));
  map.fitBounds(bounds, { padding, maxZoom: 18 });
}

/**
 * Guard marker colours keyed by status.
 */
export const GUARD_MARKER_COLORS: Record<string, string> = {
  active: "#22c55e",
  idle: "#f59e0b",
  offline: "#6b7280",
  emergency: "#ef4444",
};

/**
 * Severity colours for incident map markers.
 */
export const INCIDENT_MARKER_COLORS: Record<string, string> = {
  low: "#22c55e",
  medium: "#f59e0b",
  high: "#f97316",
  critical: "#ef4444",
};

/**
 * Create a DOM element for a guard marker.
 */
export function createGuardMarkerElement(
  name: string,
  status: string
): HTMLElement {
  const color = GUARD_MARKER_COLORS[status] || "#7a7570";

  const el = document.createElement("div");
  el.className = "guard-marker";
  el.style.cssText = `
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: ${color}25;
    border: 2px solid ${color};
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: transform 0.2s ease;
  `;

  const dot = document.createElement("div");
  dot.style.cssText = `
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: ${color};
    box-shadow: 0 0 8px ${color}60;
  `;

  el.appendChild(dot);

  if (status === "emergency") {
    el.style.animation = "pulseDot 1s ease-in-out infinite";
  }

  return el;
}

/**
 * Check if the Mapbox token is configured.
 */
export function isMapConfigured(): boolean {
  return MAPBOX_TOKEN.length > 0;
}
