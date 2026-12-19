import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import { ScreenHeader } from "@/src/components/Common";
import { useTheme } from "@/src/context/ThemeContext";
import {
  PAGE_EDGE_DISPLAY_PAGES,
  pageEdgeOrderLabel,
  parsePageEdgeJuz,
  parsePageEdgeOrder,
} from "@/src/features/page-edges/config";
import { LastJuzScreen } from "@/src/features/page-edges/LastJuzScreen";
import { OrderModeSelector } from "@/src/features/page-edges/OrderModeSelector";
import { useNavigationLock } from "@/src/hooks/use-navigation-lock";
import { RESPONSIVE_CONTENT_MAX_WIDTH, RESPONSIVE_SCREEN_CONTENT } from "@/src/theme/layout";

const GAP = 10;
const HORIZONTAL_PADDING = 20;

type RouteParams = { juz?: string; order?: string };

export default function PageEdgesPageSelectionScreen() {
  const params = useLocalSearchParams<RouteParams>();
  if (parsePageEdgeJuz(params.juz) === 30) {
    return <LastJuzScreen order={parsePageEdgeOrder(params.order)} />;
  }
  return <StandardPageSelection params={params} />;
}

function StandardPageSelection({ params }: { params: RouteParams }) {
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const juz = parsePageEdgeJuz(params.juz);
  const [order, setOrder] = useState(() => parsePageEdgeOrder(params.order));
  const { isNavigating, pendingKey, runNavigation } = useNavigationLock();

  const usableWidth = Math.min(
    width - insets.left - insets.right,
    RESPONSIVE_CONTENT_MAX_WIDTH,
  ) - HORIZONTAL_PADDING * 2;
  const columns = usableWidth >= 620 ? 4 : 2;
  const itemWidth = (usableWidth - GAP * (columns - 1)) / columns;

  if (juz === null) {
    return (
      <SafeAreaView edges={["top", "bottom"]} style={[styles.safe, styles.center, { backgroundColor: colors.background }]}>
        <Text style={[styles.errorTitle, { color: colors.textPrimary }]}>Cüz bilgisi açılamadı.</Text>
        <TouchableOpacity accessibilityRole="button" onPress={() => router.replace("/page-edges" as never)} style={[styles.errorButton, { backgroundColor: colors.primary }]}>
          <Text style={{ color: colors.textOnPrimary, fontWeight: "700" }}>Cüz Seçimine Dön</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={["top", "bottom", "left", "right"]} style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, RESPONSIVE_SCREEN_CONTENT, { paddingBottom: 28 }]}
      >
        <ScreenHeader title={juz + ". Cüz"} onBack={() => router.back()} />
        <Text style={[styles.orderCaption, { color: colors.textSecondary }]}>
          Aktif sıra: {pageEdgeOrderLabel(order)}
        </Text>
        <OrderModeSelector value={order} onChange={setOrder} />

        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Sayfa Seç</Text>
        <View style={styles.grid}>
          {PAGE_EDGE_DISPLAY_PAGES.map((displayPage) => (
            <TouchableOpacity
              key={displayPage}
              accessibilityRole="button"
              accessibilityLabel={pageEdgeOrderLabel(order) + " " + displayPage + ". sayfayı aç"}
              accessibilityState={{
                busy: pendingKey === `page-${displayPage}`,
                disabled: isNavigating,
              }}
              activeOpacity={0.84}
              disabled={isNavigating}
              onPress={() => runNavigation(`page-${displayPage}`, () => router.push({
                pathname: "/page-edges/[juz]/[page]",
                params: {
                  juz: String(juz),
                  page: String(displayPage),
                  order,
                },
              } as never))}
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
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  center: { alignItems: "center", justifyContent: "center", padding: 24 },
  content: { padding: HORIZONTAL_PADDING },
  orderCaption: { marginTop: -2, marginBottom: 12, fontSize: 13, fontWeight: "600" },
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
  errorTitle: { fontSize: 18, fontWeight: "700", textAlign: "center" },
  errorButton: { marginTop: 16, minHeight: 44, borderRadius: 12, paddingHorizontal: 16, alignItems: "center", justifyContent: "center" },
});
