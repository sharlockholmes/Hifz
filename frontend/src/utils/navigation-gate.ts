export interface NavigationGate {
  getPendingKey(): string | null;
  release(): void;
  tryAcquire(key: string): boolean;
}

/**
 * Small synchronous gate used by navigation triggers. React state updates are
 * intentionally not the lock: multiple native press events can arrive before
 * the next render. The gate closes during the first handler invocation.
 */
export function createNavigationGate(): NavigationGate {
  let pendingKey: string | null = null;

  return {
    getPendingKey: () => pendingKey,
    tryAcquire(key) {
      if (pendingKey !== null) return false;
      pendingKey = key;
      return true;
    },
    release() {
      pendingKey = null;
    },
  };
}
