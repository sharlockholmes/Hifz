/** Development-only startup marks with no production console noise. */
const startedAt = globalThis.performance?.now?.() ?? Date.now();

export function markStartup(label: string): void {
  if (typeof __DEV__ === "undefined" || !__DEV__) return;
  const now = globalThis.performance?.now?.() ?? Date.now();
  console.info(`[startup-profile] ${label} ${Math.round(now - startedAt)} ms`);
}

export function startupElapsedMs(): number {
  const now = globalThis.performance?.now?.() ?? Date.now();
  return Math.round(now - startedAt);
}
