import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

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
import { PageGrid } from "@/src/features/page-edges/PageGrid";
import { useNavigationLock } from "@/src/hooks/use-navigation-lock";
import { RESPONSIVE_SCREEN_CONTENT } from "@/src/theme/layout";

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
  const juz = parsePageEdgeJuz(params.juz);
  const [order, setOrder] = useState(() => parsePageEdgeOrder(params.order));
  const { isNavigating, pendingKey, runNavigation } = useNavigationLock();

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

        <PageGrid
          juz={juz}
          pages={PAGE_EDGE_DISPLAY_PAGES}
          order={order}
          isNavigating={isNavigating}
          pendingKey={pendingKey}
          onSelect={(displayPage) => runNavigation(`page-${displayPage}`, () => router.push({
            pathname: "/page-edges/[juz]/[page]",
            params: { juz: String(juz), page: String(displayPage), order },
          } as never))}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  center: { alignItems: "center", justifyContent: "center", padding: 24 },
  content: { padding: HORIZONTAL_PADDING },
  orderCaption: { marginTop: -2, marginBottom: 12, fontSize: 13, fontWeight: "600" },
  errorTitle: { fontSize: 18, fontWeight: "700", textAlign: "center" },
  errorButton: { marginTop: 16, minHeight: 44, borderRadius: 12, paddingHorizontal: 16, alignItems: "center", justifyContent: "center" },
});
