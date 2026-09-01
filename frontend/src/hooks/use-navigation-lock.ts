import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";

import { createNavigationGate } from "@/src/utils/navigation-gate";

interface NavigationLock {
  isNavigating: boolean;
  pendingKey: string | null;
  runNavigation(key: string, navigate: () => void): boolean;
}

/**
 * Allows one forward navigation from a screen until that screen receives focus
 * again. This follows navigation state instead of using a time-based debounce.
 */
export function useNavigationLock(): NavigationLock {
  const gateRef = useRef(createNavigationGate());
  const frameRef = useRef<number | null>(null);
  const mountedRef = useRef(true);
  const [pendingKey, setPendingKey] = useState<string | null>(null);

  const release = useCallback(() => {
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
    gateRef.current.release();
    if (mountedRef.current) setPendingKey(null);
  }, []);

  useFocusEffect(
    useCallback(() => {
      // Runs on initial focus and whenever the destination is popped. It does
      // not run again merely because pending state changed.
      release();
    }, [release]),
  );

  useEffect(() => {
    const gate = gateRef.current;
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
      gate.release();
    };
  }, []);

  const runNavigation = useCallback((key: string, navigate: () => void) => {
    if (!gateRef.current.tryAcquire(key)) return false;

    setPendingKey(key);

    // Give pressed/pending styles a render opportunity without imposing an
    // arbitrary delay. The synchronous gate already rejects queued taps.
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = null;
      try {
        navigate();
      } catch (error) {
        release();
        throw error;
      }
    });
    return true;
  }, [release]);

  return {
    isNavigating: pendingKey !== null,
    pendingKey,
    runNavigation,
  };
}
