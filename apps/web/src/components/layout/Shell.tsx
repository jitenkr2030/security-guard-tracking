"use client";

import { type ReactNode } from "react";

interface ShellProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  actions?: ReactNode;
}

/**
 * Page shell with optional header, subtitle, and action buttons.
 * Provides consistent spacing and animation for dashboard pages.
 */
export default function Shell({ children, title, subtitle, actions }: ShellProps) {
  return (
    <div className="space-y-6 animate-fade-in">
      {(title || actions) && (
        <div className="flex items-start justify-between">
          {title && (
            <div>
              <h1 className="font-display text-2xl font-extrabold text-text-primary tracking-tight">
                {title}
              </h1>
              {subtitle && (
                <p className="text-text-muted text-sm mt-1">{subtitle}</p>
              )}
            </div>
          )}
          {actions && <div className="flex items-center gap-3">{actions}</div>}
        </div>
      )}
      {children}
    </div>
  );
}
