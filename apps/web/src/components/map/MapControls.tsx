"use client";

import type { Guard } from "@shared/types/guard";

interface MapControlsProps {
  guards: Guard[];
  selectedGuardId?: string | null;
  onSelectGuard?: (id: string | null) => void;
  showIncidents: boolean;
  onToggleIncidents: () => void;
  showCheckpoints: boolean;
  onToggleCheckpoints: () => void;
  onCenterAll?: () => void;
}

/**
 * Floating map control panel with layer toggles,
 * guard quick-select, and recenter button.
 */
export default function MapControls({
  guards,
  selectedGuardId,
  onSelectGuard,
  showIncidents,
  onToggleIncidents,
  showCheckpoints,
  onToggleCheckpoints,
  onCenterAll,
}: MapControlsProps) {
  const activeGuards = guards.filter(
    (g) => g.status === "active" || g.status === "emergency"
  );

  return (
    <div className="absolute top-4 right-4 flex flex-col gap-3 z-10 w-64">
      {/* Layer Toggles */}
      <div className="bg-bg-surface/90 backdrop-blur-sm border border-bg-elevated rounded-card p-3 space-y-2">
        <p className="text-[10px] font-bold text-text-muted uppercase tracking-wider">
          Layers
        </p>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={showIncidents}
            onChange={onToggleIncidents}
            className="accent-accent"
          />
          <span className="text-xs text-text-primary">Incidents</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={showCheckpoints}
            onChange={onToggleCheckpoints}
            className="accent-accent"
          />
          <span className="text-xs text-text-primary">Checkpoints</span>
        </label>
      </div>

      {/* Active Guards Quick Select */}
      {activeGuards.length > 0 && (
        <div className="bg-bg-surface/90 backdrop-blur-sm border border-bg-elevated rounded-card p-3">
          <p className="text-[10px] font-bold text-text-muted uppercase tracking-wider mb-2">
            Active Guards ({activeGuards.length})
          </p>
          <div className="space-y-1 max-h-48 overflow-y-auto">
            {activeGuards.map((guard) => (
              <button
                key={guard.id}
                onClick={() => onSelectGuard?.(guard.id)}
                className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-left transition-colors ${
                  selectedGuardId === guard.id
                    ? "bg-accent/10 text-accent"
                    : "hover:bg-bg-elevated/50 text-text-secondary"
                }`}
              >
                <div
                  className={`w-2 h-2 rounded-full ${
                    guard.status === "emergency"
                      ? "bg-status-emergency animate-pulse-dot"
                      : "bg-status-active"
                  }`}
                />
                <span className="text-xs font-semibold truncate">
                  {guard.name}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Recenter */}
      {onCenterAll && (
        <button
          onClick={onCenterAll}
          className="bg-bg-surface/90 backdrop-blur-sm border border-bg-elevated rounded-card px-3 py-2 text-xs font-bold text-text-muted hover:text-accent transition-colors text-center"
        >
          ◎ Center on All
        </button>
      )}
    </div>
  );
}
