"use client";

import { use } from "react";
import { useGuardById } from "@/hooks/useGuardById";
import GuardStatusBadge from "@/components/guards/GuardStatusBadge";
import GuardTrail from "@/components/map/GuardTrail";
import IncidentCard from "@/components/incidents/IncidentCard";
import { formatTimestamp, formatDuration, timeAgo } from "@shared/utils/time";
import { formatCoordinates } from "@shared/utils/geo";
import Link from "next/link";

export default function GuardDetailPage({
  params,
}: {
  params: Promise<{ guardId: string }>;
}) {
  const { guardId } = use(params);
  const { guard, shifts, incidents, locationPings, isLoading } =
    useGuardById(guardId);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!guard) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4">
        <p className="text-text-muted text-lg">Guard not found</p>
        <Link
          href="/guards"
          className="text-accent hover:text-accent-hover text-sm font-bold"
        >
          ← Back to Guards
        </Link>
      </div>
    );
  }

  const activeShift = shifts.find((s) => s.status === "active");
  const completedShifts = shifts.filter((s) => s.status === "completed");
  const totalHours = completedShifts.reduce((acc, s) => {
    if (s.endTime) return acc + (s.endTime - s.startTime);
    return acc;
  }, 0);

  const lastPing = locationPings[locationPings.length - 1];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Back Link */}
      <Link
        href="/guards"
        className="inline-flex items-center gap-1 text-accent hover:text-accent-hover text-sm font-bold transition-colors"
      >
        ← Back to Guards
      </Link>

      {/* Profile Header */}
      <div className="bg-bg-surface border border-bg-elevated rounded-card p-6">
        <div className="flex items-start gap-5">
          <div className="w-16 h-16 rounded-full bg-bg-elevated flex items-center justify-center text-xl font-bold text-accent shrink-0">
            {guard.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-1">
              <h1 className="font-display text-2xl font-extrabold text-text-primary tracking-tight">
                {guard.name}
              </h1>
              <GuardStatusBadge status={guard.status} />
            </div>
            <p className="text-text-muted text-sm mb-4">
              Badge #{guard.badgeNumber} · {guard.role.charAt(0).toUpperCase() + guard.role.slice(1)}
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Info label="Email" value={guard.email} />
              <Info label="Phone" value={guard.phone || "—"} />
              <Info label="Site" value={guard.site || "—"} />
              <Info label="Zone" value={guard.zone || "—"} />
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Total Shifts" value={completedShifts.length.toString()} />
        <StatCard label="Total Hours" value={formatDuration(totalHours)} />
        <StatCard label="Incidents" value={incidents.length.toString()} />
        <StatCard
          label="Last Location"
          value={lastPing ? timeAgo(lastPing.timestamp) : "—"}
        />
      </div>

      {/* Two Column */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Location */}
        <div className="bg-bg-surface border border-bg-elevated rounded-card overflow-hidden">
          <div className="px-5 py-4 border-b border-bg-elevated">
            <h2 className="font-display font-bold text-text-primary">
              Recent Location
            </h2>
          </div>
          <div className="p-5">
            {lastPing ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-text-muted uppercase tracking-wider">
                    Coordinates
                  </span>
                  <span className="text-sm font-mono text-text-primary">
                    {formatCoordinates(lastPing.lat, lastPing.lng)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-text-muted uppercase tracking-wider">
                    Last Update
                  </span>
                  <span className="text-sm text-text-primary">
                    {timeAgo(lastPing.timestamp)}
                  </span>
                </div>
                {lastPing.accuracy && (
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-text-muted uppercase tracking-wider">
                      Accuracy
                    </span>
                    <span className="text-sm text-text-primary">
                      ±{Math.round(lastPing.accuracy)}m
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-text-muted text-sm text-center py-4">
                No location data available
              </p>
            )}
          </div>
        </div>

        {/* Shift History */}
        <div className="bg-bg-surface border border-bg-elevated rounded-card overflow-hidden">
          <div className="px-5 py-4 border-b border-bg-elevated">
            <h2 className="font-display font-bold text-text-primary">
              Recent Shifts
            </h2>
          </div>
          <div className="divide-y divide-bg-elevated max-h-80 overflow-y-auto">
            {shifts.length === 0 ? (
              <div className="px-5 py-8 text-center text-text-muted text-sm">
                No shifts recorded
              </div>
            ) : (
              shifts.slice(0, 8).map((shift) => (
                <div
                  key={shift.id}
                  className="px-5 py-3 hover:bg-bg-elevated/30 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-text-primary">
                        {shift.zone}
                      </p>
                      <p className="text-xs text-text-muted">
                        {formatTimestamp(shift.startTime, { dateOnly: true })}
                      </p>
                    </div>
                    <div className="text-right">
                      <span
                        className={`text-xs font-bold uppercase ${
                          shift.status === "active"
                            ? "text-status-active"
                            : shift.status === "completed"
                            ? "text-text-muted"
                            : "text-status-idle"
                        }`}
                      >
                        {shift.status}
                      </span>
                      {shift.endTime && (
                        <p className="text-xs text-text-muted">
                          {formatDuration(shift.endTime - shift.startTime)}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Incidents */}
      <div className="bg-bg-surface border border-bg-elevated rounded-card overflow-hidden">
        <div className="px-5 py-4 border-b border-bg-elevated">
          <h2 className="font-display font-bold text-text-primary">
            Incidents ({incidents.length})
          </h2>
        </div>
        <div className="divide-y divide-bg-elevated max-h-96 overflow-y-auto">
          {incidents.length === 0 ? (
            <div className="px-5 py-8 text-center text-text-muted text-sm">
              No incidents reported
            </div>
          ) : (
            incidents.map((incident) => (
              <IncidentCard key={incident.id} incident={incident} />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-text-muted uppercase tracking-wider mb-0.5">
        {label}
      </p>
      <p className="text-sm text-text-primary truncate">{value}</p>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-bg-surface border border-bg-elevated rounded-card p-4 text-center">
      <p className="text-2xl font-extrabold text-accent">{value}</p>
      <p className="text-xs text-text-muted uppercase tracking-wider mt-1">
        {label}
      </p>
    </div>
  );
}
