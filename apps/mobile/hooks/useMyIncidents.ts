import { useEffect, useState } from "react";
import { db } from "@/lib/instant";
import type { Incident } from "@shared/types/incident";

interface UseMyIncidentsReturn {
  incidents: Incident[];
  recentIncidents: Incident[];
  incidentCount: number;
  isLoading: boolean;
}

export function useMyIncidents(): UseMyIncidentsReturn {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [guardId, setGuardId] = useState<string | null>(null);

  // Get current guard ID
  useEffect(() => {
    const unsubscribe = db.subscribeAuth((auth) => {
      if (auth.user) {
        setGuardId(auth.user.id);
      }
    });
    return () => unsubscribe();
  }, []);

  // Subscribe to incidents for this guard
  useEffect(() => {
    if (!guardId) {
      setIsLoading(false);
      return;
    }

    const unsubscribe = db.subscribeQuery(
      {
        incidents: {
          $: {
            where: { guardId },
            order: { createdAt: "desc" },
          },
        },
      },
      (resp) => {
        if (resp.data?.incidents) {
          setIncidents(resp.data.incidents as Incident[]);
        }
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, [guardId]);

  // Get recent incidents (last 7 days)
  const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const recentIncidents = incidents.filter(
    (inc) => inc.createdAt >= sevenDaysAgo
  );

  return {
    incidents,
    recentIncidents,
    incidentCount: incidents.length,
    isLoading,
  };
}
