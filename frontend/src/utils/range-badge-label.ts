/**
 * Lightweight home/settings label. It deliberately avoids importing Quran
 * data, so a home badge cannot initialise the full 6,236-ayah index.
 */
import { MemorizationRange, RevisionCycleState } from "@/src/types";

const clampJuz = (value: number | undefined, fallback: number) =>
  Math.max(1, Math.min(30, Math.floor(value ?? fallback)));

export function rangeBadgeLabel(
  range: MemorizationRange | undefined,
  revision: RevisionCycleState | undefined,
): string {
  if (!range || range.kind === "all") return "Tüm Kuran";

  switch (range.kind) {
    case "single_juz":
      return `${clampJuz(range.singleJuz, 1)}. Cüz`;
    case "multiple_juz": {
      const start = clampJuz(Math.min(range.juzStart ?? 1, range.juzEnd ?? 30), 1);
      const end = clampJuz(Math.max(range.juzStart ?? 1, range.juzEnd ?? 30), 30);
      return start === end ? `${start}. Cüz` : `${start}–${end}. Cüz`;
    }
    case "individual_surahs": {
      const count = (range.surahs ?? []).filter((surah) => surah >= 1 && surah <= 114).length;
      return count === 1 ? "1 Sure" : count > 1 ? `${count} Sure` : "Tüm Kuran";
    }
    case "ile_git_1":
    case "ile_git_2":
    case "ile_git_3":
    case "ile_git_5":
    case "ile_git_10": {
      const pages = Number(range.kind.replace("ile_git_", ""));
      const cycle = Math.max(1, Math.min(20, Math.floor(revision?.activeCycle ?? 1)));
      const juz = clampJuz(revision?.activeJuz, 1);
      return `Dönüş ${cycle} · ${pages} ile git · ${juz}. Cüz`;
    }
    default:
      return "Tüm Kuran";
  }
}
