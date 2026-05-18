"use client";

import { useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";
import { createMap, GUARD_MARKER_COLORS, INCIDENT_MARKER_COLORS } from "@/lib/map";
import type { Guard } from "@shared/types/guard";
import type { Incident } from "@shared/types/incident";
import type { Checkpoint } from "@shared/types/checkpoint";
import { geofenceCircleGeoJSON } from "@/lib/geofence";

interface LiveMapProps {
  guards: Guard[];
  incidents: Incident[];
  checkpoints: Checkpoint[];
  selectedGuardId?: string | null;
  onSelectGuard?: (guardId: string | null) => void;
}

export default function LiveMap({
  guards,
  incidents,
  checkpoints,
  selectedGuardId,
  onSelectGuard,
}: LiveMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const guardMarkersRef = useRef<Map<string, mapboxgl.Marker>>(new Map());
  const incidentMarkersRef = useRef<Map<string, mapboxgl.Marker>>(new Map());

  // Initialize map
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    mapRef.current = createMap(containerRef.current);
    return () => {
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  // Update guard markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const currentIds = new Set(guards.map((g) => g.id));

    guardMarkersRef.current.forEach((marker, id) => {
      if (!currentIds.has(id)) {
        marker.remove();
        guardMarkersRef.current.delete(id);
      }
    });

    guards.forEach((guard) => {
      if (!guard.lastLat || !guard.lastLng) return;

      const existing = guardMarkersRef.current.get(guard.id);

      if (existing) {
        existing.setLngLat([guard.lastLng, guard.lastLat]);
        const el = existing.getElement();
        const color = GUARD_MARKER_COLORS[guard.status] || "#7a7570";
        el.style.borderColor = color;
        const dot = el.querySelector("div") as HTMLElement;
        if (dot) dot.style.backgroundColor = color;
      } else {
        const el = document.createElement("div");
        const color = GUARD_MARKER_COLORS[guard.status] || "#7a7570";
        el.style.cssText = `
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: ${color}20;
          border: 2px solid ${color};
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: box-shadow 0.2s ease;
        `;

        const dot = document.createElement("div");
        dot.style.cssText = `
          width: 14px;
          height: 14px;
          border-radius: 50%;
          background: ${color};
          box-shadow: 0 0 6px ${color}80;
        `;
        el.appendChild(dot);

        el.addEventListener("click", (e) => {
          e.stopPropagation();
          onSelectGuard?.(guard.id);
        });

        const popup = new mapboxgl.Popup({
          closeButton: false,
          closeOnClick: false,
          offset: 20,
        }).setHTML(
          '<div style="background:#1a1a1a;padding:8px 12px;border-radius:8px;border:1px solid #2a2a2a;">' +
          '<p style="color:#f0ece4;font-size:13px;font-weight:700;margin:0;">' + guard.name + '</p>' +
          '<p style="color:#7a7570;font-size:11px;margin:2px 0 0;">#' + guard.badgeNumber + ' · ' + (guard.zone || "—") + '</p>' +
          '</div>'
        );

        el.addEventListener("mouseenter", () =>
          popup.addTo(map).setLngLat([guard.lastLng!, guard.lastLat!])
        );
        el.addEventListener("mouseleave", () => popup.remove());

        const marker = new mapboxgl.Marker({ element: el })
          .setLngLat([guard.lastLng, guard.lastLat])
          .addTo(map);

        guardMarkersRef.current.set(guard.id, marker);
      }
    });
  }, [guards, selectedGuardId, onSelectGuard]);

  // Update incident markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const currentIds = new Set(incidents.map((i) => i.id));

    incidentMarkersRef.current.forEach((marker, id) => {
      if (!currentIds.has(id)) {
        marker.remove();
        incidentMarkersRef.current.delete(id);
      }
    });

    incidents.forEach((incident) => {
      if (incidentMarkersRef.current.has(incident.id)) return;

      const color = INCIDENT_MARKER_COLORS[incident.severity] || "#7a7570";

      const el = document.createElement("div");
      el.style.cssText = `
        width: 24px;
        height: 24px;
        border-radius: 50%;
        background: ${color};
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        font-size: 12px;
        box-shadow: 0 0 8px ${color}60;
      `;
      el.textContent = "⚠";

      const popup = new mapboxgl.Popup({
        closeButton: false,
        closeOnClick: false,
        offset: 16,
      }).setHTML(
        '<div style="background:#1a1a1a;padding:8px 12px;border-radius:8px;border:1px solid #2a2a2a;">' +
        '<p style="color:#f0ece4;font-size:13px;font-weight:700;margin:0;">' + incident.title + '</p>' +
        '<p style="color:' + color + ';font-size:11px;margin:2px 0 0;text-transform:uppercase;font-weight:700;">' + incident.severity + ' · ' + incident.type + '</p>' +
        '</div>'
      );

      el.addEventListener("mouseenter", () =>
        popup.addTo(map).setLngLat([incident.lng, incident.lat])
      );
      el.addEventListener("mouseleave", () => popup.remove());

      const marker = new mapboxgl.Marker({ element: el })
        .setLngLat([incident.lng, incident.lat])
        .addTo(map);

      incidentMarkersRef.current.set(incident.id, marker);
    });
  }, [incidents]);

  // Draw checkpoint geofences
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const sourceId = "checkpoint-geofences";

    const addLayers = () => {
      const features = checkpoints.map((cp) => ({
        type: "Feature" as const,
        properties: { name: cp.name, radius: cp.radius },
        geometry: {
          type: "Polygon" as const,
          coordinates: [geofenceCircleGeoJSON(cp.lng, cp.lat, cp.radius)],
        },
      }));

      const geojsonData = {
        type: "FeatureCollection" as const,
        features,
      };

      if (map.getSource(sourceId)) {
        (map.getSource(sourceId) as mapboxgl.GeoJSONSource).setData(geojsonData);
        return;
      }

      map.addSource(sourceId, { type: "geojson", data: geojsonData });

      map.addLayer({
        id: sourceId + "-fill",
        type: "fill",
        source: sourceId,
        paint: { "fill-color": "#e8c547", "fill-opacity": 0.06 },
      });

      map.addLayer({
        id: sourceId + "-outline",
        type: "line",
        source: sourceId,
        paint: { "line-color": "#e8c547", "line-width": 1, "line-opacity": 0.3 },
      });
    };

    if (map.isStyleLoaded()) {
      addLayers();
    } else {
      map.on("load", addLayers);
    }
  }, [checkpoints]);

  return (
    <div className="relative w-full h-full">
      <div ref={containerRef} className="absolute inset-0" />
      <div className="absolute bottom-4 left-4 bg-bg-surface/90 backdrop-blur-sm border border-bg-elevated rounded-card px-4 py-3 z-10">
        <p className="text-[10px] font-bold text-text-muted uppercase tracking-wider mb-2">Legend</p>
        <div className="flex items-center gap-4">
          {Object.entries(GUARD_MARKER_COLORS).map(([status, color]) => (
            <div key={status} className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
              <span className="text-[10px] text-text-muted capitalize">{status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
