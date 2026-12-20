
import { useLocalSearchParams, useRouter } from "expo-router";
import { memo, useCallback, useEffect, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import { ScreenHeader } from "@/src/components/Common";
import { useTheme } from "@/src/context/ThemeContext";
import {
  PAGE_EDGE_JUZS,
  pageEdgeJuzCaption,
  parsePageEdgeOrder,
} from "@/src/features/page-edges/config";
import { OrderModeSelector } from "@/src/features/page-edges/OrderModeSelector";
import { useNavigationLock } from "@/src/hooks/use-navigation-lock";
import {
  RESPONSIVE_CONTENT_MAX_WIDTH,
  RESPONSIVE_SCREEN_CONTENT,
  TAB_SCREEN_CONTENT_BOTTOM_PADDING,
} from "@/src/theme/layout";

const GAP = 10;
const HORIZONTAL_PADDING = 20;

export default function PageEdgesJuzSelectionScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ order?: string }>();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [order, setOrder] = useState(() => parsePageEdgeOrder(params.order));
  const { isNavigating, pendingKey, runNavigation } = useNavigationLock();

  useEffect(() => {
    router.prefetch({
      pathname: "/page-edges/[juz]",
      params: { juz: "1", order },
    } as never);
  }, [order, router]);

  const openJuz = useCallback((juz: number) => {
    runNavigation(`juz-${juz}`, () => router.push({
      pathname: "/page-edges/[juz]",
      params: juz === 30 ? { juz: "30" } : { juz: String(juz), order },
    } as never));
  }, [order, router, runNavigation]);

  const usableWidth = Math.min(
    width - insets.left - insets.right,
    RESPONSIVE_CONTENT_MAX_WIDTH,
  ) - HORIZONTAL_PADDING * 2;
  const columns = 3;
  const itemWidth = (usableWidth - GAP * (columns - 1)) / columns;

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, RESPONSIVE_SCREEN_CONTENT, { paddingBottom: TAB_SCREEN_CONTENT_BOTTOM_PADDING }]}
      >
        <ScreenHeader title="Sayfa Başları / Sonları" />
        <Text style={[styles.description, { color: colors.textSecondary }]}>
          Sayfaların ilk ve son ayetlerini çalış. 30. cüz her zaman normal sırada açılır.
        </Text>

        <OrderModeSelector value={order} onChange={setOrder} />

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Cüz Seç</Text>
          <View style={[styles.rangeBadge, { backgroundColor: colors.primaryMuted, borderColor: colors.borderSoft }]}>
            <Text style={[styles.rangeBadgeText, { color: colors.warning }]}>1–30</Text>
          </View>
        </View>
        <View style={styles.grid} pointerEvents={isNavigating ? "none" : "auto"}>
          {PAGE_EDGE_JUZS.map((juz) => (
            <JuzCard
              key={juz}
              juz={juz}
              width={itemWidth}
              busy={pendingKey === `juz-${juz}`}
              onSelect={openJuz}
            />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

interface JuzCardProps {
  juz: number;
  width: number;
  busy: boolean;
  onSelect: (juz: number) => void;
}

// Keep the other 29 cards unchanged when navigation starts or focus returns.
const JuzCard = memo(function JuzCard({ juz, width, busy, onSelect }: JuzCardProps) {
  const { colors, mode } = useTheme();
  const caption = pageEdgeJuzCaption(juz);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={juz + ". Cüzü aç, " + caption}
      accessibilityState={{ busy, disabled: busy }}
      disabled={busy}
      onPress={() => onSelect(juz)}
      style={({ pressed }) => [
        styles.juzCard,
        {
          width,
          backgroundColor: pressed ? colors.surfaceElevated : colors.card,
          borderColor: pressed ? colors.primary : colors.border,
          shadowColor: mode === "dark" ? "#000" : colors.shadow,
          shadowOpacity: pressed ? 0.16 : 0.09,
          elevation: pressed ? 4 : 2,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
      ]}
    >
      <View
        pointerEvents="none"
        style={[styles.cornerDetail, { borderColor: colors.warning }]}
      />
      <Text style={[styles.juzNumber, { color: colors.primary }]}>
        {String(juz).padStart(2, "0")}
      </Text>
      <Text style={[styles.juzLabel, { color: colors.textSecondary }]}>CÜZ</Text>
      <Text style={[styles.pageCount, { color: colors.textMuted }]}>{caption.replace(" · ", "\n")}</Text>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: HORIZONTAL_PADDING },
  description: { marginTop: -2, marginBottom: 12, fontSize: 13, lineHeight: 19 },
  sectionHeader: {
    marginTop: 18,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  sectionTitle: { fontSize: 17, lineHeight: 22, fontWeight: "700" },
  rangeBadge: {
    minWidth: 42,
    minHeight: 24,
    paddingHorizontal: 9,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
    justifyContent: "center",
  },
  rangeBadgeText: { fontSize: 11, lineHeight: 15, fontWeight: "800", letterSpacing: 0.35 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: GAP },
  juzCard: {
    minHeight: 112,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: "center",
    // Keep the numbers aligned when a caption needs a second line.
    justifyContent: "flex-start",
    paddingHorizontal: 8,
    paddingTop: 21.5,
    paddingBottom: 12,
    overflow: "visible",
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  cornerDetail: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 14,
    height: 14,
    borderTopWidth: 1,
    borderRightWidth: 1,
    borderTopRightRadius: 4,
    opacity: 0.26,
  },
  juzNumber: {
    fontSize: 29,
    lineHeight: 34,
    fontWeight: "800",
    letterSpacing: 0.3,
    textAlign: "center",
    fontVariant: ["tabular-nums"],
  },
  juzLabel: {
    marginTop: -1,
    fontSize: 10,
    lineHeight: 14,
    fontWeight: "800",
    letterSpacing: 1.7,
    textAlign: "center",
  },
  pageCount: { marginTop: 5, fontSize: 11, lineHeight: 15, fontWeight: "600", textAlign: "center" },
});
