"use client";

import { useState } from "react";
import { useActiveShifts } from "@/hooks/useActiveShifts";
import ShiftCard from "@/components/shifts/ShiftCard";
import PatrolProgress from "@/components/shifts/PatrolProgress";
import { formatTimestamp, formatDuration } from "@shared/utils/time";
import Link from "next/link";
import type { ShiftStatus } from "@shared/types/shift";

type FilterStatus = "all" | ShiftStatus;

export default function ShiftsPage() {
  const { shifts, shiftSummary, isLoading } = useActiveShifts();
  const [filter, setFilter] = useState<FilterStatus>("all");

  const filtered =
    filter === "all"
      ? shifts
      : shifts.filter((s) => s.status === filter);

  const statusCounts = {
    all: shifts.length,
    active: shiftSummary.active,
    scheduled: shiftSummary.scheduled,
    completed: shiftSummary.completed,
    missed: shiftSummary.missed,
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="font-display text-2xl font-extrabold text-text-primary tracking-tight">
          Shifts
        </h1>
        <p className="text-text-muted text-sm mt-1">
          {shiftSummary.active} active · {shiftSummary.scheduled} scheduled
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {(["active", "scheduled", "completed", "missed"] as ShiftStatus[]).map(
          (status) => (
            <div
              key={status}
              className="bg-bg-surface border border-bg-elevated rounded-card p-4 text-center"
            >
              <p className="text-2xl font-extrabold text-accent">
                {statusCounts[status]}
              </p>
              <p className="text-xs text-text-muted uppercase tracking-wider mt-1">
                {status}
              </p>
            </div>
          )
        )}
      </div>

      {/* Filter */}
      <div className="flex items-center gap-2">
        {(["all", "active", "scheduled", "completed", "missed"] as FilterStatus[]).map(
          (status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-3 py-1.5 rounded-badge text-xs font-bold border transition-colors ${
                filter === status
                  ? "bg-bg-elevated border-accent text-accent"
                  : "bg-bg-surface border-bg-elevated text-text-muted hover:text-text-secondary"
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          )
        )}
      </div>

      {/* Shift List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-bg-surface border border-bg-elevated rounded-card p-12 text-center">
            <p className="text-text-muted">No shifts found</p>
          </div>
        ) : (
          filtered.map((shift) => (
            <Link
              key={shift.id}
              href={`/shifts/${shift.id}`}
              className="block"
            >
              <ShiftCard shift={shift} />
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
