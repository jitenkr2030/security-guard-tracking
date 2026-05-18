"use client";

import Link from "next/link";
import { useCheckpoints } from "@/hooks/useCheckpoints";
import { useGuards } from "@/hooks/useGuards";

export default function SettingsPage() {
  const { checkpoints, isLoading: checkpointsLoading } = useCheckpoints();
  const { guards, isLoading: guardsLoading } = useGuards();

  const isLoading = checkpointsLoading || guardsLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const adminCount = guards.filter((g) => g.role === "admin").length;
  const supervisorCount = guards.filter((g) => g.role === "supervisor").length;
  const guardCount = guards.filter((g) => g.role === "guard").length;
  const activeCheckpoints = checkpoints.filter((cp) => cp.active).length;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="font-display text-2xl font-extrabold text-text-primary tracking-tight">
          Settings
        </h1>
        <p className="text-text-muted text-sm mt-1">
          System configuration and management
        </p>
      </div>

      {/* Settings Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Checkpoints */}
        <Link
          href="/settings/checkpoints"
          className="bg-bg-surface border border-bg-elevated rounded-card p-6 hover:border-accent/30 transition-colors group"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-2xl">📍</span>
            <span className="text-xs font-bold text-text-muted group-hover:text-accent transition-colors">
              Manage →
            </span>
          </div>
          <h2 className="font-display text-lg font-bold text-text-primary mb-1">
            Checkpoints
          </h2>
          <p className="text-text-muted text-sm mb-4">
            Configure patrol checkpoints and geofence boundaries
          </p>
          <div className="flex items-center gap-4">
            <div>
              <p className="text-xl font-extrabold text-accent">
                {checkpoints.length}
              </p>
              <p className="text-xs text-text-muted">Total</p>
            </div>
            <div className="w-px h-8 bg-bg-elevated" />
            <div>
              <p className="text-xl font-extrabold text-status-active">
                {activeCheckpoints}
              </p>
              <p className="text-xs text-text-muted">Active</p>
            </div>
          </div>
        </Link>

        {/* Team */}
        <div className="bg-bg-surface border border-bg-elevated rounded-card p-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-2xl">👥</span>
          </div>
          <h2 className="font-display text-lg font-bold text-text-primary mb-1">
            Team
          </h2>
          <p className="text-text-muted text-sm mb-4">
            Guard profiles managed through InstantDB auth
          </p>
          <div className="flex items-center gap-4">
            <div>
              <p className="text-xl font-extrabold text-accent">{adminCount}</p>
              <p className="text-xs text-text-muted">Admins</p>
            </div>
            <div className="w-px h-8 bg-bg-elevated" />
            <div>
              <p className="text-xl font-extrabold text-status-info">
                {supervisorCount}
              </p>
              <p className="text-xs text-text-muted">Supervisors</p>
            </div>
            <div className="w-px h-8 bg-bg-elevated" />
            <div>
              <p className="text-xl font-extrabold text-status-active">
                {guardCount}
              </p>
              <p className="text-xs text-text-muted">Guards</p>
            </div>
          </div>
        </div>

        {/* System Info */}
        <div className="bg-bg-surface border border-bg-elevated rounded-card p-6 md:col-span-2">
          <h2 className="font-display text-lg font-bold text-text-primary mb-4">
            System Information
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-xs text-text-muted uppercase tracking-wider mb-1">
                Platform
              </p>
              <p className="text-sm font-semibold text-text-primary">
                GuardTrack v1.0
              </p>
            </div>
            <div>
              <p className="text-xs text-text-muted uppercase tracking-wider mb-1">
                Real-Time Engine
              </p>
              <p className="text-sm font-semibold text-text-primary">
                InstantDB
              </p>
            </div>
            <div>
              <p className="text-xs text-text-muted uppercase tracking-wider mb-1">
                Dashboard
              </p>
              <p className="text-sm font-semibold text-text-primary">
                Next.js 14
              </p>
            </div>
            <div>
              <p className="text-xs text-text-muted uppercase tracking-wider mb-1">
                Mobile App
              </p>
              <p className="text-sm font-semibold text-text-primary">
                Expo / React Native
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
