/**
 * RevisionGrid
 * ────────────
 * The Turkish hifz workflow expects a 20 × 30 completion grid — 20
 * revision cycles, each with all 30 juz. This component visualises the
 * currently-selected cycle as a 5-column grid of 30 juz tiles.
 *
 * Passive-organiser contract:
 *   • Never auto-advances. The user picks freely.
 *   • Tapping a tile makes that juz the "active" one.
 *   • A separate switch (owned by the parent) toggles completion for
 *     the active juz on/off.
 *   • Completed tiles show a subtle gold checkmark; the active tile has
 *     a bold primary-colour ring on top of that.
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { useTheme } from "@/src/context/ThemeContext";

interface RevisionGridProps {
  /** 1..30 — cycle whose juz tiles we are rendering. */
  cycle: number;
  /** 1..30 — currently active juz within this cycle. */
  activeJuz: number;
  /**
   * Sparse "completed" map keyed by `${cycle}-${juz}`.
   * The parent owns this; the grid just reads.
   */
  completions: Record<string, number>;
  /** Fired when a juz tile is tapped. */
  onSelect: (juz: number) => void;
}

const JUZS = Array.from({ length: 30 }, (_, i) => i + 1);

export function RevisionGrid({ cycle, activeJuz, completions, onSelect }: RevisionGridProps) {
  const { colors } = useTheme();
  return (
    <View style={styles.grid} testID={`revision-grid-${cycle}`}>
      {JUZS.map((juz) => {
        const key = `${cycle}-${juz}`;
        const completed = completions[key] !== undefined;
        const active = juz === activeJuz;
        const bg = completed
          ? colors.primary + "22"
          : active
            ? colors.secondary + "1A"
            : colors.surfaceSecondary;
        const border = active ? colors.secondary : completed ? colors.primary : colors.border;
        return (
          <TouchableOpacity
            key={juz}
            testID={`juz-cell-${cycle}-${juz}`}
            onPress={() => onSelect(juz)}
            activeOpacity={0.7}
            style={[
              styles.cell,
              {
                backgroundColor: bg,
                borderColor: border,
                borderWidth: active ? 2 : 1,
              },
            ]}
          >
            <Text
              style={[
                styles.num,
                {
                  color: colors.textPrimary,
                  fontWeight: active ? "800" : "700",
                },
              ]}
            >
              {juz}
            </Text>
            {completed ? (
              <View style={[styles.badge, { backgroundColor: colors.primary }]}>
                <Ionicons name="checkmark" size={9} color="#fff" />
              </View>
            ) : null}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    justifyContent: "flex-start",
  },
  cell: {
    // 5 columns fit within a 320-ish container: (320 - 4*6) / 5 ≈ 59.
    // We let flexBasis do the math via percentage so it scales.
    width: "18%",
    aspectRatio: 1,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  num: {
    fontSize: 14,
    fontVariant: ["tabular-nums"],
  },
  badge: {
    position: "absolute",
    top: -3,
    right: -3,
    width: 15,
    height: 15,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
});
