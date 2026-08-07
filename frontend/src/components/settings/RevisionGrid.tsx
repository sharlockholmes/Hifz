/**
 * RevisionGrid
 * ────────────
 * 20 × 30 completion grid used by the Dönüş Modu screen. Renders the
 * 30 juz tiles of a single revision cycle in a 5-column grid.
 *
 * Passive-organiser contract:
 *   • Never auto-advances. The user picks freely.
 *   • Tapping a tile toggles the completion state for that juz in the
 *     current cycle AND marks it as the active study juz for quiz
 *     scoping. A tap twice removes the completion flag but keeps the
 *     juz active for scope purposes.
 *   • The active tile is highlighted with a secondary-colour ring so the
 *     student always sees which juz will be used for quiz generation.
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { useTheme } from "@/src/context/ThemeContext";

interface RevisionGridProps {
  /** 1..20 — cycle whose juz tiles we are rendering. */
  cycle: number;
  /** 1..30 — currently active juz within this cycle. */
  activeJuz: number;
  /**
   * Sparse "completed" map keyed by `${cycle}-${juz}`.
   * The parent owns this; the grid just reads.
   */
  completions: Record<string, number>;
  /**
   * Fired when a juz tile is tapped. The parent should toggle the
   * completion for (cycle, juz) and set the active juz.
   */
  onToggle: (juz: number) => void;
}

const JUZS = Array.from({ length: 30 }, (_, i) => i + 1);

export function RevisionGrid({ cycle, activeJuz, completions, onToggle }: RevisionGridProps) {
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
            onPress={() => onToggle(juz)}
            activeOpacity={0.7}
            style={[
              styles.cell,
              {
                backgroundColor: bg,
              },
            ]}
          >
            {/*
             * The border is an overlay, so its 1px/2px selected state can
             * never change the content box.  This keeps the number at the
             * exact same centre in normal, active and completed tiles.
             */}
            <View
              pointerEvents="none"
              style={[
                styles.borderOverlay,
                {
                  borderColor: border,
                  borderWidth: active ? 2 : 1,
                },
              ]}
            />
            <View style={styles.inner}>
              <Text
                style={[
                  styles.num,
                  {
                    color: colors.textPrimary,
                    // The active state is communicated by its ring. Keeping
                    // the same text metrics prevents a weight-specific
                    // Android baseline shift in the selected cell.
                    fontWeight: "700",
                  },
                ]}
              >
                {juz}
              </Text>
            </View>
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
    position: "relative",
    overflow: "visible",
  },
  borderOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 10,
  },
  inner: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  num: {
    fontSize: 14,
    lineHeight: 16,
    includeFontPadding: false,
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
