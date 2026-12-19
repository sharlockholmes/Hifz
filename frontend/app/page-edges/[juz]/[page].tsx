import Ionicons from "@expo/vector-icons/Ionicons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ScreenHeader } from "@/src/components/Common";
import { useTheme } from "@/src/context/ThemeContext";
import type { Ayah } from "@/src/data/ayahs";
import {
  PAGE_EDGE_DISPLAY_PAGES,
  parsePageEdgeDisplayPage,
  parsePageEdgeJuz,
  parsePageEdgeOrder,
} from "@/src/features/page-edges/config";
import { LastJuzScreen } from "@/src/features/page-edges/LastJuzScreen";
import { EdgeNavigation, PageOrder } from "@/src/features/page-edges/EdgeControls";
import { RESPONSIVE_SCREEN_CONTENT } from "@/src/theme/layout";
import { mushafPageForJuzDisplayPage } from "@/src/utils/hifz-juz-page";

type AyahCardComponent = typeof import("@/src/components/AyahCard").AyahCard;

interface LoadedEdges {
  AyahCardComponent: AyahCardComponent;
  firstAyah: Ayah;
  lastAyah: Ayah;
}

type LoadState =
  | { status: "loading" }
  | { status: "ready"; edges: LoadedEdges }
  | { status: "error" };

type RouteParams = { juz?: string; page?: string; order?: string };

export default function PageEdgesDetailScreen() {
  const params = useLocalSearchParams<RouteParams>();
  if (parsePageEdgeJuz(params.juz) === 30) {
    return <LastJuzScreen order={parsePageEdgeOrder(params.order)} target={params.page ?? ""} />;
  }
  return <StandardDetail params={params} />;
}

function StandardDetail({ params }: { params: RouteParams }) {
  const { colors, settings } = useTheme();
  const router = useRouter();
  const juz = parsePageEdgeJuz(params.juz);
  const initialPage = parsePageEdgeDisplayPage(params.page);
  const [displayPage, setDisplayPage] = useState(initialPage ?? 1);
  const [order, setOrder] = useState(() => parsePageEdgeOrder(params.order));
  const [loadState, setLoadState] = useState<LoadState>({ status: "loading" });

  const mushafPage = useMemo(
    () => juz === null ? null : mushafPageForJuzDisplayPage(juz, displayPage, order),
    [displayPage, juz, order],
  );

  useEffect(() => {
    let active = true;
    if (mushafPage === null) {
      setLoadState({ status: "error" });
      return () => { active = false; };
    }

    setLoadState({ status: "loading" });
    void Promise.all([
      import("@/src/features/page-edges/data"),
      import("@/src/components/AyahCard"),
    ])
      .then(([{ pageEdgesForMushafPage }, { AyahCard }]) => {
        if (!active) return;
        const result = pageEdgesForMushafPage(mushafPage);
        setLoadState(result
          ? { status: "ready", edges: { AyahCardComponent: AyahCard, firstAyah: result.firstAyah, lastAyah: result.lastAyah } }
          : { status: "error" });
      })
      .catch(() => {
        if (active) setLoadState({ status: "error" });
      });

    return () => { active = false; };
  }, [mushafPage]);

  if (juz === null || initialPage === null) {
    return (
      <SafeAreaView edges={["top", "bottom"]} style={[styles.safe, styles.center, { backgroundColor: colors.background }]}>
        <Text style={[styles.errorTitle, { color: colors.textPrimary }]}>Sayfa bilgisi açılamadı.</Text>
        <TouchableOpacity accessibilityRole="button" onPress={() => router.replace("/page-edges" as never)} style={[styles.errorButton, { backgroundColor: colors.primary }]}>
          <Text style={{ color: colors.textOnPrimary, fontWeight: "700" }}>Cüz Seçimine Dön</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const ReadyAyahCard = loadState.status === "ready" ? loadState.edges.AyahCardComponent : null;

  return (
    <SafeAreaView edges={["top", "bottom", "left", "right"]} style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, RESPONSIVE_SCREEN_CONTENT, { paddingBottom: 28 }]}
      >
        <ScreenHeader
          title={juz + ". Cüz — " + displayPage + ". Sayfa"}
          onBack={() => router.back()}
        />
        <PageOrder order={order} onChange={setOrder} />

        {loadState.status === "loading" ? (
          <View style={[styles.stateCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <ActivityIndicator color={colors.primary} />
            <Text style={[styles.stateText, { color: colors.textSecondary }]}>Sayfa bilgileri hazırlanıyor…</Text>
          </View>
        ) : null}

        {loadState.status === "error" ? (
          <View style={[styles.stateCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="alert-circle-outline" size={24} color={colors.error} />
            <Text style={[styles.errorTitle, { color: colors.textPrimary }]}>Bu sayfanın ayet bilgileri bulunamadı.</Text>
            <Text style={[styles.stateText, { color: colors.textSecondary }]}>Lütfen başka bir sayfa seçip tekrar deneyin.</Text>
          </View>
        ) : null}

        {loadState.status === "ready" && ReadyAyahCard ? (
          <View style={styles.edges}>
            <View
              accessible
              accessibilityLabel={"Sayfa Başı. " + loadState.edges.firstAyah.surahName + ", " + loadState.edges.firstAyah.ayahNumber + ". Ayet. " + loadState.edges.firstAyah.arabic}
            >
              <Text style={[styles.edgeTitle, { color: colors.textPrimary }]}>Sayfa Başı</Text>
              <ReadyAyahCard
                testID="page-edge-first-ayah"
                arabic={loadState.edges.firstAyah.arabic}
                caption={loadState.edges.firstAyah.surahName + " • AYET " + loadState.edges.firstAyah.ayahNumber}
                fontScale={settings.fontScale}
              />
            </View>

            <View
              accessible
              accessibilityLabel={"Sayfa Sonu. " + loadState.edges.lastAyah.surahName + ", " + loadState.edges.lastAyah.ayahNumber + ". Ayet. " + loadState.edges.lastAyah.arabic}
            >
              <Text style={[styles.edgeTitle, { color: colors.textPrimary }]}>Sayfa Sonu</Text>
              <ReadyAyahCard
                testID="page-edge-last-ayah"
                arabic={loadState.edges.lastAyah.arabic}
                caption={loadState.edges.lastAyah.surahName + " • AYET " + loadState.edges.lastAyah.ayahNumber}
                fontScale={settings.fontScale}
              />
            </View>
          </View>
        ) : null}

        <EdgeNavigation
          position={displayPage - 1}
          count={PAGE_EDGE_DISPLAY_PAGES.length}
          onSelect={(position) => setDisplayPage(position + 1)}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  center: { alignItems: "center", justifyContent: "center", padding: 24 },
  content: { padding: 20 },
  stateCard: {
    minHeight: 150,
    marginTop: 20,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  stateText: { marginTop: 10, fontSize: 13, lineHeight: 19, textAlign: "center" },
  errorTitle: { marginTop: 8, fontSize: 17, fontWeight: "700", textAlign: "center" },
  errorButton: { marginTop: 16, minHeight: 44, borderRadius: 12, paddingHorizontal: 16, alignItems: "center", justifyContent: "center" },
  edges: { marginTop: 22, gap: 22 },
  edgeTitle: { marginBottom: 10, fontSize: 18, fontWeight: "800" },
});
