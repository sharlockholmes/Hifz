import { StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTheme } from "@/src/context/ThemeContext";
import { pageEdgeOrderLabel } from "@/src/features/page-edges/config";
import { RESPONSIVE_CONTENT_MAX_WIDTH } from "@/src/theme/layout";
import type { JuzPageOrderMode } from "@/src/utils/hifz-juz-page";

const GAP = 10;
const HORIZONTAL_PADDING = 20;

interface Props {
  juz: number;
  pages: readonly number[];
  order: JuzPageOrderMode;
  isNavigating: boolean;
  pendingKey: string | null;
  onSelect: (page: number) => void;
}

export function PageGrid({ juz, pages, order, isNavigating, pendingKey, onSelect }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const usableWidth = Math.min(
    width - insets.left - insets.right,
    RESPONSIVE_CONTENT_MAX_WIDTH,
  ) - HORIZONTAL_PADDING * 2;
  const columns = usableWidth >= 620 ? 4 : 2;
  const itemWidth = (usableWidth - GAP * (columns - 1)) / columns;

  return (
    <>
      <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Sayfa Seç</Text>
      <View style={styles.grid}>
        {pages.map((displayPage) => (
          <TouchableOpacity
            key={displayPage}
            testID={juz === 30 ? "juz30-" + displayPage : undefined}
            accessibilityRole="button"
            accessibilityLabel={pageEdgeOrderLabel(order) + " " + displayPage + ". sayfayı aç"}
            accessibilityState={{
              busy: pendingKey === `page-${displayPage}`,
              disabled: isNavigating,
            }}
            activeOpacity={0.84}
            disabled={isNavigating}
            onPress={() => onSelect(displayPage)}
            style={[
              styles.pageCard,
              {
                width: itemWidth,
                backgroundColor: colors.card,
                borderColor: pendingKey === `page-${displayPage}` ? colors.primary : colors.border,
                opacity: isNavigating && pendingKey !== `page-${displayPage}` ? 0.62 : 1,
              },
            ]}
          >
            <Text style={[styles.pageNumber, { color: colors.primary }]}>{displayPage}</Text>
            <Text style={[styles.pageLabel, { color: colors.textSecondary }]}>Sayfa</Text>
          </TouchableOpacity>
        ))}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  sectionTitle: { marginTop: 22, marginBottom: 12, fontSize: 17, fontWeight: "700" },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: GAP },
  pageCard: {
    minHeight: 76,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 10,
  },
  pageNumber: { fontSize: 22, fontWeight: "800" },
  pageLabel: { marginTop: 2, fontSize: 12, fontWeight: "600" },
});
