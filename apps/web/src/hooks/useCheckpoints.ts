"use client";

import { db } from "@/lib/instant";
import type { Checkpoint } from "@shared/types/checkpoint";

interface UseCheckpointsReturn {
  checkpoints: Checkpoint[];
  isLoading: boolean;
}

/**
 * Live query hook for all checkpoints.
 * Returns all checkpoints ordered by name.
 */
export function useCheckpoints(): UseCheckpointsReturn {
  const { data, isLoading } = db.useQuery({
    checkpoints: {
      $: { order: { name: "asc" } },
    },
  });

  const checkpoints = (data?.checkpoints || []) as Checkpoint[];

  return { checkpoints, isLoading };
}
