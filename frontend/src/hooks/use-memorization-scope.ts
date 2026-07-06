/**
 * useMemorizationScope
 * ────────────────────
 * Reactive, memoised access to the currently-active AyahScope. Screens
 * that need to generate questions or display the active-range badge
 * should use this instead of calling `computeScope` themselves — the
 * memo saves us re-scanning 6236 ayahs on every render.
 *
 *   const scope = useMemorizationScope();
 *   generateQuiz(mode, 10, "medium", avoid, scope, { strict });
 */

import { useMemo } from "react";

import { useTheme } from "@/src/context/ThemeContext";
import { AyahScope, computeScope } from "@/src/utils/memorization-range";

export function useMemorizationScope(): AyahScope {
  const { settings } = useTheme();
  return useMemo(
    () => computeScope(settings.memorizationRange, settings.revisionCycle),
    // Compare by JSON so nested-object references from AsyncStorage don't
    // cause infinite recomputes — the values themselves are small.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify(settings.memorizationRange), JSON.stringify(settings.revisionCycle)],
  );
}
