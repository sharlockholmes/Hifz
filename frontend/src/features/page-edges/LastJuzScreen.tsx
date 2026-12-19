import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ScreenHeader } from "@/src/components/Common";
import { useTheme } from "@/src/context/ThemeContext";
import { OrderModeSelector } from "@/src/features/page-edges/OrderModeSelector";
import type { LastJuzEntry } from "@/src/features/page-edges/last-juz";
import { useNavigationLock } from "@/src/hooks/use-navigation-lock";
import { RESPONSIVE_SCREEN_CONTENT } from "@/src/theme/layout";
import type { JuzPageOrderMode } from "@/src/utils/hifz-juz-page";

type Catalog = typeof import("./last-juz");
type Props = { order: JuzPageOrderMode; target?: string };
const AyahCard = lazy(async () => ({ default: (await import("@/src/components/AyahCard")).AyahCard }));

// Keep Quran data and the Arabic renderer out of the tab's startup path.
export function LastJuzScreen({ order, target }: Props) {
  const { colors } = useTheme();
  const router = useRouter();
  const [data, setData] = useState<Catalog | null>();
  useEffect(() => {
    let active = true;
    void import("./last-juz")
      .then((catalog) => { if (active) setData(catalog); })
      .catch(() => { if (active) setData(null); });
    return () => { active = false; };
  }, []);

  const back = () => router.canGoBack() ? router.back() : router.replace("/page-edges" as never);
  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      {data === undefined ? <ActivityIndicator style={styles.screen} color={colors.primary} />
        : !data ? <ScreenHeader title="30. cüz yüklenemedi." onBack={back} />
        : target === undefined ? <Index data={data} order={order} back={back} />
        : <Detail key={target} target={target} data={data} order={order} back={back} />}
    </SafeAreaView>
  );
}

type ContentProps = { data: Catalog; order: JuzPageOrderMode; back: () => void };

function Index({ data, order: initialOrder, back }: ContentProps) {
  const { colors } = useTheme();
  const router = useRouter();
  const { isNavigating, pendingKey, runNavigation } = useNavigationLock();
  const [kind, setKind] = useState<LastJuzEntry["kind"]>("page");
  const [order, setOrder] = useState(initialOrder);
  const byPage = kind === "page";
  return (
    <ScrollView contentContainerStyle={[RESPONSIVE_SCREEN_CONTENT, styles.content]}>
      <ScreenHeader title="30. Cüz" subtitle="Medine Mushafı · 582–604" onBack={back} />
      <View accessibilityRole="tablist" style={[styles.tabs, { borderColor: colors.border }]}>
        {(["page", "surah"] as const).map((key) => (
          <Pressable
            key={key}
            accessibilityRole="tab"
            accessibilityState={{ selected: key === kind }}
            onPress={() => setKind(key)}
            style={[styles.tab, { borderBottomColor: kind === key ? colors.primary : "transparent" }]}
          >
            <Text style={[styles.tabText, { color: kind === key ? colors.primary : colors.textSecondary }]}>
              {key === "page" ? `Sayfalar (${data.pages.length})` : `Sureler (${data.surahs.length})`}
            </Text>
          </Pressable>
        ))}
      </View>
      {byPage && <OrderModeSelector value={order} onChange={setOrder} />}
      <Text style={[styles.hint, { color: colors.textSecondary }]}>
        {byPage
          ? order === "hifz" ? "Son sayfadan başla. Sayfa numaraları Nebe’den itibaren sayılır." : "İlk ve son ayeti okumak için bir sayfa seç."
          : "Sayfa numaraları cüzün başından itibaren verilir."}
      </Text>
      <View style={styles.columns}>
        {[byPage ? "Sayfa" : "Sure", "Başı", "Sonu"].map((title) => (
          <Text key={title} style={[styles.cell, styles.label, { color: colors.textSecondary }]}>{title}</Text>
        ))}
        <View style={styles.arrow} />
      </View>
      {data.entries(kind, order).map((entry) => {
        const first = data.edgeSummary(kind, entry.first);
        const last = data.edgeSummary(kind, entry.last);
        return (
          <Pressable
            key={entry.key}
            testID={`juz30-${entry.key}`}
            accessibilityRole="button"
            accessibilityLabel={`${entry.title}, ${entry.subtitle}. Başı ${first}, sonu ${last}. Ayetleri aç.`}
            accessibilityState={{ disabled: isNavigating, busy: pendingKey === entry.key }}
            disabled={isNavigating}
            onPress={() => runNavigation(entry.key, () => router.push({
              pathname: "/page-edges/[juz]/[page]",
              params: { juz: "30", page: entry.key, order },
            } as never))}
            style={({ pressed }) => [
              styles.columns, styles.entry,
              { backgroundColor: pressed || pendingKey === entry.key ? colors.primaryMuted : colors.card, borderColor: colors.border },
            ]}
          >
            <View style={styles.cell}>
              <Text style={[styles.name, { color: colors.primary }]}>{entry.title}</Text>
              <Text style={[styles.meta, { color: colors.textSecondary }]}>{entry.subtitle}</Text>
            </View>
            <Text style={[styles.cell, styles.value, { color: colors.textPrimary }]}>{first}</Text>
            <Text style={[styles.cell, styles.value, { color: colors.textPrimary }]}>{last}</Text>
            <Ionicons style={styles.arrow} name="chevron-forward" size={16} color={colors.textMuted} />
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

function Detail({ data, target, order, back }: ContentProps & { target: string }) {
  const { colors, settings } = useTheme();
  const scroll = useRef<ScrollView>(null);
  const kind = target.startsWith("sure-") ? "surah" : "page";
  const items = data.entries(kind, order);
  const [position, setPosition] = useState(() => items.findIndex((item) => item.key === target));
  const entry = items[position];
  if (!entry) return <ScreenHeader title="Kayıt bulunamadı." onBack={back} />;
  const isPage = kind === "page";
  const unit = isPage ? "Sayfa" : "Sure";
  const info = isPage && order === "hifz" ? ` · Hafızlıkta ${position + 1}. sıra` : "";
  return (
    <ScrollView ref={scroll} contentContainerStyle={[RESPONSIVE_SCREEN_CONTENT, styles.content]}>
      <ScreenHeader title={`30. Cüz · ${entry.title}`} subtitle={entry.subtitle + info} onBack={back} />
      <Suspense fallback={<ActivityIndicator color={colors.primary} />}>
        {[entry.first, entry.last].map((ayah, index) => {
          const title = unit + (index === 0 ? " Başı" : " Sonu");
          const location = data.edgeLocation(kind, ayah);
          const caption = `${ayah.surahName} · ${ayah.ayahNumber}. ayet`;
          return (
            <View key={ayah.id} style={styles.edge} accessible
              accessibilityLabel={[title, location, isPage ? null : caption, ayah.arabic].filter(Boolean).join(". ")}>
              <Text style={[styles.edgeTitle, { color: colors.textPrimary }]}>{title}</Text>
              <Text style={[styles.location, { color: colors.primary }]}>{location}</Text>
              <AyahCard
                testID={index === 0 ? "page-edge-first-ayah" : "page-edge-last-ayah"}
                arabic={ayah.arabic}
                caption={isPage ? undefined : caption}
                fontScale={settings.fontScale}
              />
            </View>
          );
        })}
      </Suspense>
      <View style={styles.navigation}>
        {([-1, 1] as const).map((step) => {
          const next = position + step;
          const disabled = !items[next];
          const text = step === 1 ? "Sonraki" : "Önceki";
          return (
            <Pressable key={step} accessibilityRole="button" disabled={disabled}
              accessibilityState={{ disabled }} accessibilityLabel={text + (isPage ? " sayfa" : " sure")}
              onPress={() => { setPosition(next); scroll.current?.scrollTo({ y: 0, animated: false }); }}
              style={({ pressed }) => [styles.navButton, {
                backgroundColor: step === 1 ? colors.primary : colors.surface,
                borderColor: step === 1 ? colors.primary : colors.border,
                opacity: disabled ? 0.4 : pressed ? 0.8 : 1,
              }]}>
              <Text style={[styles.tabText, { color: step === 1 ? colors.textOnPrimary : colors.textPrimary }]}>{text}</Text>
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: 18, paddingTop: 10, paddingBottom: 28 },
  tabs: { flexDirection: "row", borderBottomWidth: StyleSheet.hairlineWidth, marginBottom: 14 },
  tab: { flex: 1, alignItems: "center", justifyContent: "center", minHeight: 46, borderBottomWidth: 3 },
  tabText: { fontWeight: "700", fontSize: 15 },
  hint: { marginTop: 4, marginBottom: 14, fontSize: 13, lineHeight: 19 },
  columns: { flexDirection: "row", alignItems: "center", paddingHorizontal: 12, gap: 5, marginBottom: 8 },
  cell: { flex: 1, minWidth: 0 },
  arrow: { width: 16 },
  label: { fontSize: 12, fontWeight: "600" },
  entry: { borderWidth: 1, borderRadius: 15, paddingVertical: 12, minHeight: 63 },
  name: { fontSize: 15, fontWeight: "700" },
  meta: { fontSize: 11, marginTop: 3 },
  value: { fontSize: 14, fontWeight: "500", lineHeight: 20 },
  edge: { marginTop: 18 },
  edgeTitle: { fontSize: 18, fontWeight: "800" },
  location: { marginTop: 4, marginBottom: 10, fontSize: 15, fontWeight: "600" },
  navigation: { flexDirection: "row", gap: 12, marginTop: 24 },
  navButton: { flex: 1, minHeight: 48, borderWidth: 1, borderRadius: 14, alignItems: "center", justifyContent: "center" },
});
