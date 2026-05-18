"use client";

import { use } from "react";
import { useShiftById } from "@/hooks/useShiftById";
import PatrolProgress from "@/components/shifts/PatrolProgress";
import ShiftTimeline from "@/components/shifts/ShiftTimeline";
import IncidentCard from "@/components/incidents/IncidentCard";
import GuardStatusBadge from "@/components/guards/GuardStatusBadge";
import { formatTimestamp, formatDuration, timeAgo } from "@shared/utils/time";
import Link from "next/link";

export default function ShiftDetailPage({
  params,
}: {
  params: Promise<{ shiftId: string }>;
}) {
  const { shiftId } = use(params);
  const { shift, guard, checkpoints, verifications, incidents, locationPings, isLoading } =
    useShiftById(shiftId);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!shift) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4">
        <p className="text-text-muted text-lg">Shift not found</p>
        <Link
          href="/shifts"
          className="text-accent hover:text-accent-hover text-sm font-bold"
        >
          ← Back to Shifts
        </Link>
      </div>
    );
  }

  const duration = shift.endTime
    ? shift.endTime - shift.startTime
    : Date.now() - shift.startTime;

  const lastPing = locationPings[locationPings.length - 1];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Back */}
      <Link
        href="/shifts"
        className="inline-flex items-center gap-1 text-accent hover:text-accent-hover text-sm font-bold transition-colors"
      >
        ← Back to Shifts
      </Link>

      {/* Shift Header */}
      <div className="bg-bg-surface border border-bg-elevated rounded-card p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="font-display text-2xl font-extrabold text-text-primary">
                {shift.zone}
              </h1>
              <span
                className={`px-3 py-1 rounded-badge text-xs font-bold uppercase border ${
                  shift.status === "active"
                    ? "border-status-active text-status-active"
                    : shift.status === "completed"
                    ? "border-text-muted text-text-muted"
                    : shift.status === "missed"
                    ? "border-status-emergency text-status-emergency"
                    : "border-status-info text-status-info"
                }`}
              >
                {shift.status}
              </span>
            </div>
            <p className="text-text-muted text-sm">{shift.site}</p>
          </div>
        </div>

        {/* Guard Info */}
        {guard && (
          <div className="flex items-center gap-3 p-4 bg-bg rounded-xl mb-4">
            <div className="w-10 h-10 rounded-full bg-bg-elevated flex items-center justify-center text-sm font-bold text-accent">
              {guard.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-text-primary">{guard.name}</p>
              <p className="text-xs text-text-muted">#{guard.badgeNumber}</p>
            </div>
            <GuardStatusBadge status={guard.status} />
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <p className="text-xs text-text-muted uppercase tracking-wider">Start</p>
            <p className="text-sm font-bold text-text-primary mt-1">
              {formatTimestamp(shift.startTime)}
            </p>
          </div>
          <div className="text-center">
            <p className="text-xs text-text-muted uppercase tracking-wider">Duration</p>
            <p className="text-sm font-bold text-accent mt-1">
              {formatDuration(duration)}
            </p>
          </div>
          <div className="text-center">
            <p className="text-xs text-text-muted uppercase tracking-wider">Last Ping</p>
            <p className="text-sm font-bold text-text-primary mt-1">
              {lastPing ? timeAgo(lastPing.timestamp) : "—"}
            </p>
          </div>
        </div>
      </div>

      {/* Patrol Progress */}
      <PatrolProgress
        checkpoints={checkpoints}
        verifications={verifications}
      />

      {/* Two Column */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Timeline */}
        <ShiftTimeline
          shift={shift}
          verifications={verifications}
          incidents={incidents}
        />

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
                No incidents this shift
              </div>
            ) : (
              incidents.map((inc) => (
                <IncidentCard key={inc.id} incident={inc} />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
