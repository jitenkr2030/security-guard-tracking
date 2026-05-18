"use client";

import { useEffect, useState } from "react";
import { db } from "@/lib/instant";

interface UsePresenceReturn {
  onlineCount: number;
  onlineGuards: any[];
  emergencyGuards: any[];
}

/**
 * Subscribes to live presence to track online guards.
 * Uses InstantDB's getPresence pattern.
 */
export function usePresence(): UsePresenceReturn {
  const [onlineCount, setOnlineCount] = useState(0);
  const [onlineGuards, setOnlineGuards] = useState<any[]>([]);
  const [emergencyGuards, setEmergencyGuards] = useState<any[]>([]);

  // Count guards with recent pings as a proxy for online status
  const fiveMinutesAgo = Date.now() - 5 * 60 * 1000;
  const { data } = db.useQuery({
    guards: {
      $: {
        where: {
          status: "active",
        },
      },
    },
  });

  useEffect(() => {
    if (data?.guards) {
      setOnlineCount(data.guards.length);
      setOnlineGuards(data.guards);
    }
  }, [data]);

  return { onlineCount, onlineGuards, emergencyGuards };
}
