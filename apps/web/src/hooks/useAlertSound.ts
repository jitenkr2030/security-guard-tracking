"use client";

import { useCallback, useEffect, useRef } from "react";

interface UseAlertSoundOptions {
  enabled?: boolean;
  volume?: number;
}

/**
 * Hook that plays an alert sound when triggered.
 * Used for critical incident notifications on the dashboard.
 * Falls back gracefully if audio is not available.
 */
export function useAlertSound(options: UseAlertSoundOptions = {}) {
  const { enabled = true, volume = 0.6 } = options;
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const canPlayRef = useRef(false);

  // Initialize audio element
  useEffect(() => {
    if (!enabled) return;

    try {
      const audio = new Audio("/sounds/alert.mp3");
      audio.volume = volume;
      audio.preload = "auto";

      audio.addEventListener("canplaythrough", () => {
        canPlayRef.current = true;
      });

      audio.addEventListener("error", () => {
        canPlayRef.current = false;
      });

      audioRef.current = audio;
    } catch {
      canPlayRef.current = false;
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [enabled, volume]);

  /**
   * Play the alert sound. Respects user interaction requirements
   * by catching autoplay restrictions silently.
   */
  const play = useCallback(() => {
    if (!enabled || !audioRef.current || !canPlayRef.current) return;

    try {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {
        // Autoplay blocked — silent fallback
      });
    } catch {
      // Audio not available
    }
  }, [enabled]);

  /**
   * Stop and reset the alert sound.
   */
  const stop = useCallback(() => {
    if (!audioRef.current) return;
    try {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    } catch {
      // Ignore
    }
  }, []);

  return { play, stop };
}
