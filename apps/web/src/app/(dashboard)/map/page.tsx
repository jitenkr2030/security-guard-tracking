"use client";

import { useState } from "react";
import { useGuards } from "@/hooks/useGuards";
import { useIncidents } from "@/hooks/useIncidents";
import { useCheckpoints } from "@/hooks/useCheckpoints";
import LiveMap from "@/components/map/LiveMap";
import GuardStatusBadge from "@/components/guards/GuardStatusBadge";
import IncidentSeverityBadge from "@/components/incidents/IncidentSeverityBadge";
import { timeAgo } from "@shared/utils/time";

export default function MapPage() {
  const { guards, isLoading: guardsLoading } = useGuards();
  const { incidents } = useIncidents({ status: "open" });
  const { checkpoints } = useCheckpoints();
  const [selectedGuardId, setSelectedGuardId] = useState<string | null>(null);
  const [showIncidents, setShowIncidents] = useState(true);
  const [showCheckpoints, setShowCheckpoints] = useState(true);

  const selectedGuard = guards.find((g) => g.id === selectedGuardId);

  return (
    <div className="h-full flex flex-col -m-6 animate-fade-in">
      {/* Map fills available space */}
      <div className="flex-1 relative">
        <LiveMap
          guards={guards}
          incidents={showIncidents ? incidents : []}
          checkpoints={showCheckpoints ? checkpoints : []}
          selectedGuardId={selectedGuardId}
          onSelectGuard={setSelectedGuardId}
        />

        {/* Map Controls Overlay */}
        <div className="absolute top-4 left-4 flex flex-col gap-2 z-10">
          <button
            onClick={() => setShowIncidents(!showIncidents)}
            className={`px-3 py-2 rounded-button text-xs font-bold border transition-colors ${
              showIncidents
                ? "bg-bg-surface border-accent text-accent"
                : "bg-bg-surface/80 border-bg-elevated text-text-muted"
            }`}
          >
            ⚠ Incidents
          </button>
          <button
            onClick={() => setShowCheckpoints(!showCheckpoints)}
            className={`px-3 py-2 rounded-button text-xs font-bold border transition-colors ${
              showCheckpoints
                ? "bg-bg-surface border-accent text-accent"
                : "bg-bg-surface/80 border-bg-elevated text-text-muted"
            }`}
          >
            📍 Checkpoints
          </button>
        </div>

        {/* Guard Detail Panel */}
        {selectedGuard && (
          <div className="absolute top-4 right-4 w-80 bg-bg-surface border border-bg-elevated rounded-card shadow-elevated z-10 animate-slide-up">
            <div className="p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-bg-elevated flex items-center justify-center text-sm font-bold text-accent">
                    {selectedGuard.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .toUpperCase()
                      .slice(0, 2)}
                  </div>
                  <div>
                    <p className="font-bold text-text-primary">
                      {selectedGuard.name}
                    </p>
                    <p className="text-xs text-text-muted">
                      #{selectedGuard.badgeNumber}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedGuardId(null)}
                  className="w-8 h-8 rounded-full bg-bg-elevated flex items-center justify-center text-text-muted hover:text-text-primary transition-colors"
                >
                  ✕
                </button>
              </div>

              <div className="flex items-center gap-2 mb-4">
                <GuardStatusBadge status={selectedGuard.status} />
                {selectedGuard.zone && (
                  <span className="text-xs text-text-muted">
                    {selectedGuard.zone}
                  </span>
                )}
              </div>

              {selectedGuard.lastPingAt && (
                <div className="bg-bg rounded-xl p-3 mb-4">
                  <p className="text-xs text-text-muted uppercase tracking-wider mb-1">
                    Last Ping
                  </p>
                  <p className="text-sm font-mono text-text-primary">
                    {timeAgo(selectedGuard.lastPingAt)}
                  </p>
                </div>
              )}

              <a
                href={`/guards/${selectedGuard.id}`}
                className="block w-full text-center bg-accent hover:bg-accent-hover text-bg font-bold py-2.5 rounded-button text-sm transition-colors"
              >
                View Full Profile
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
