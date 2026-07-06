import { t } from "@/src/i18n";
import { QuizMode } from "@/src/types";

export interface QuizModeMeta {
  key: QuizMode;
  title: string;
  shortTitle: string;
  description: string;
  icon: string; // ionicons name
  span: 1 | 2; // bento grid span
  accent: "primary" | "gold" | "surface";
}

/**
 * Quiz mode catalog. Titles/descriptions go through the i18n runtime so
 * later locale swaps automatically feed into the home screen bento grid.
 *
 * Because titles are resolved lazily (via getter functions) the array is
 * re-computed at import time — safe today since locale is fixed at boot.
 */
export const QUIZ_MODES: QuizModeMeta[] = [
  {
    key: "page_start",
    title: t("modes.page_start.title"),
    shortTitle: t("modes.page_start.short"),
    description: t("modes.page_start.desc"),
    icon: "arrow-up-circle",
    span: 2,
    accent: "primary",
  },
  {
    key: "page_end",
    title: t("modes.page_end.title"),
    shortTitle: t("modes.page_end.short"),
    description: t("modes.page_end.desc"),
    icon: "arrow-down-circle",
    span: 2,
    accent: "primary",
  },
  {
    key: "surah",
    title: t("modes.surah.title"),
    shortTitle: t("modes.surah.short"),
    description: t("modes.surah.desc"),
    icon: "book",
    span: 1,
    accent: "gold",
  },
  {
    key: "juz",
    title: t("modes.juz.title"),
    shortTitle: t("modes.juz.short"),
    description: t("modes.juz.desc"),
    icon: "library",
    span: 1,
    accent: "gold",
  },
  {
    key: "continue",
    title: t("modes.continue.title"),
    shortTitle: t("modes.continue.short"),
    description: t("modes.continue.desc"),
    icon: "play-forward",
    span: 1,
    accent: "surface",
  },
  {
    key: "previous",
    title: t("modes.previous.title"),
    shortTitle: t("modes.previous.short"),
    description: t("modes.previous.desc"),
    icon: "arrow-back-circle",
    span: 1,
    accent: "surface",
  },
  {
    key: "next",
    title: t("modes.next.title"),
    shortTitle: t("modes.next.short"),
    description: t("modes.next.desc"),
    icon: "arrow-forward-circle",
    span: 1,
    accent: "surface",
  },
];

export function getModeMeta(mode: QuizMode): QuizModeMeta {
  return QUIZ_MODES.find((m) => m.key === mode) || QUIZ_MODES[0];
}
