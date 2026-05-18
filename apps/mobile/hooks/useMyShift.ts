import { useEffect, useState } from "react";
import { db } from "@/lib/instant";
import type { Guard } from "@shared/types/guard";
import type { Shift } from "@shared/types/shift";

interface UseMyShiftReturn {
  currentGuard: Guard | null;
  shift: Shift | null;
  shifts: Shift[];
  isLoading: boolean;
}

export function useMyShift(): UseMyShiftReturn {
  const [currentGuard, setCurrentGuard] = useState<Guard | null>(null);
  const [shift, setShift] = useState<Shift | null>(null);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Get authenticated user and their guard profile
  useEffect(() => {
    const unsubscribe = db.subscribeAuth((auth) => {
      if (!auth.user) {
        setCurrentGuard(null);
        setIsLoading(false);
        return;
      }

      // Subscribe to the guard profile linked to this auth user
      const unsubGuard = db.subscribeQuery(
        { guards: { $: { where: { id: auth.user.id } } } },
        (resp) => {
          if (resp.data?.guards?.length) {
            setCurrentGuard(resp.data.guards[0] as Guard);
          }
          setIsLoading(false);
        }
      );

      return () => unsubGuard();
    });

    return () => unsubscribe();
  }, []);

  // Subscribe to shifts for the current guard
  useEffect(() => {
    if (!currentGuard?.id) return;

    const unsubscribe = db.subscribeQuery(
      {
        shifts: {
          $: {
            where: { guardId: currentGuard.id },
            order: { startTime: "desc" },
          },
        },
      },
      (resp) => {
        const allShifts = (resp.data?.shifts || []) as Shift[];
        setShifts(allShifts);

        // Find the currently active shift
        const activeShift = allShifts.find((s) => s.status === "active") || null;
        setShift(activeShift);
      }
    );

    return () => unsubscribe();
  }, [currentGuard?.id]);

  return { currentGuard, shift, shifts, isLoading };
}
