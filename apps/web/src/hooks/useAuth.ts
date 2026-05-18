"use client";

import { db } from "@/lib/instant";

interface UseAuthReturn {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: any | null;
}

/**
 * Auth state hook using InstantDB's useAuth() hook.
 */
export function useAuth(): UseAuthReturn {
  const { user, isLoading, error } = db.useAuth();

  return {
    isAuthenticated: !!user,
    isLoading,
    user: user || null,
  };
}
