import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ScreenHeader } from "@/src/components/Common";
import { useTheme } from "@/src/context/ThemeContext";
import { EdgeNavigation, PageOrder } from "@/src/features/page-edges/EdgeControls";
import { PageGrid } from "@/src/features/page-edges/PageGrid";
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

function useOpenEntry(order: JuzPageOrderMode) {
  const router = useRouter();
  const { isNavigating, pendingKey, runNavigation } = useNavigationLock();
  function openEntry(key: string) {
    const pending = key.startsWith("sure-") ? key : "page-" + key;
    runNavigation(pending, () => router.push({
      pathname: "/page-edges/[juz]/[page]",
      params: { juz: "30", page: key, order },
    } as never));
  }
  return { isNavigating, pendingKey, openEntry };
}

function Index({ data, order: initialOrder, back }: ContentProps) {
  const { colors } = useTheme();
  const [kind, setKind] = useState<LastJuzEntry["kind"]>("page");
  const [order, setOrder] = useState(initialOrder);
  const { isNavigating, pendingKey, openEntry } = useOpenEntry(order);
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, RESPONSIVE_SCREEN_CONTENT]}>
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
      {kind === "page" ? (
        <>
          <OrderModeSelector value={order} onChange={setOrder} />
          {order === "hifz" && (
            <Text style={[styles.hint, { color: colors.textSecondary }]}>
              Sayfalar sondan başa sıralanır. 1. sayfa Nebe ile başlar.
            </Text>
          )}
          <PageGrid
            juz={30}
            pages={data.entries("page", order).map((page) => Number(page.key))}
            order={order}
            pendingKey={pendingKey}
            isNavigating={isNavigating}
            onSelect={(page) => openEntry(String(page))}
          />
        </>
      ) : (
        <>
          <Text style={[styles.hint, { color: colors.textSecondary }]}>
            Sayfa numaraları cüzün başından itibaren verilir.
          </Text>
          <SurahList data={data} items={data.surahs} order={order} />
        </>
      )}
    </ScrollView>
  );
}

function SurahList({ data, items, order }: Omit<ContentProps, "back"> & { items: LastJuzEntry[] }) {
  const { colors } = useTheme();
  const { isNavigating, pendingKey, openEntry } = useOpenEntry(order);
  return (
    <View style={styles.surahs}>
      <View style={styles.columns}>
        {["Sure", "Başı", "Sonu"].map((title, i) => (
          <Text key={title} style={[styles.cell, i === 0 && styles.nameCell, styles.label, { color: colors.textSecondary }]}>
            {title}
          </Text>
        ))}
        <View style={styles.arrow} />
      </View>
      {items.map((entry) => {
        const first = data.edgeSummary("surah", entry.first);
        const last = data.edgeSummary("surah", entry.last);
        return (
          <Pressable
            key={entry.key}
            testID={"juz30-" + entry.key}
            accessibilityRole="button"
            accessibilityLabel={`${entry.title}, ${entry.subtitle}. Başı ${first}, sonu ${last}. Ayetleri aç.`}
            accessibilityState={{ disabled: isNavigating, busy: pendingKey === entry.key }}
            disabled={isNavigating}
            onPress={() => openEntry(entry.key)}
            style={({ pressed }) => [
              styles.columns, styles.entry,
              {
                backgroundColor: pressed ? colors.primaryMuted : colors.card,
                borderColor: pendingKey === entry.key ? colors.primary : colors.border,
                opacity: isNavigating && pendingKey !== entry.key ? 0.62 : 1,
              },
            ]}
          >
            <View style={[styles.cell, styles.nameCell]}>
              <Text style={[styles.name, { color: colors.primary }]}>{entry.title}</Text>
              <Text style={[styles.meta, { color: colors.textSecondary }]}>{entry.subtitle}</Text>
            </View>
            <Text style={[styles.cell, styles.value, { color: colors.textPrimary }]}>{first}</Text>
            <Text style={[styles.cell, styles.value, { color: colors.textPrimary }]}>{last}</Text>
            <Ionicons style={styles.arrow} name="chevron-forward" size={16} color={colors.textMuted} />
          </Pressable>
        );
      })}
    </View>
  );
}

function Detail({ data, target, order: initialOrder, back }: ContentProps & { target: string }) {
  const { colors, settings } = useTheme();
  const scroll = useRef<ScrollView>(null);
  const kind = target.startsWith("sure-") ? "surah" : "page";
  const [order, setOrder] = useState(initialOrder);
  // A change of direction must keep the displayed Mushaf page in view.
  const [selected, setSelected] = useState(target);
  const items = data.entries(kind, order);
  const position = items.findIndex((item) => item.key === selected);
  const entry = items[position];
  if (!entry) return <ScreenHeader title="Kayıt bulunamadı." onBack={back} />;
  const isPage = kind === "page";
  const unit = isPage ? "Sayfa" : "Sure";
  const info = isPage && order === "hifz" ? ` · Hafızlıkta ${position + 1}. sıra` : "";
  const related = isPage ? data.surahsOnPage(entry.first.page) : [];
  return (
    <ScrollView
      ref={scroll}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[styles.content, RESPONSIVE_SCREEN_CONTENT]}
    >
      <ScreenHeader
        title={"30. Cüz — " + (isPage ? entry.key + ". Sayfa" : entry.title)}
        subtitle={entry.subtitle + info}
        onBack={back}
      />
      {isPage && <PageOrder order={order} onChange={setOrder} />}
      <Suspense fallback={<ActivityIndicator color={colors.primary} />}>
        {[entry.first, entry.last].map((ayah, index) => {
          const title = unit + (index === 0 ? " Başı" : " Sonu");
          const location = data.edgeLocation(kind, ayah);
          const caption = isPage ? location : `${ayah.surahName} • AYET ${ayah.ayahNumber}`;
          return (
            <View
              key={ayah.id}
              style={styles.edge}
              accessible
              accessibilityLabel={[title, location, isPage ? null : caption, ayah.arabic].filter(Boolean).join(". ")}
            >
              <Text style={[styles.edgeTitle, { color: colors.textPrimary }]}>{title}</Text>
              {!isPage && <Text style={[styles.location, { color: colors.primary }]}>{location}</Text>}
              <AyahCard
                testID={index === 0 ? "page-edge-first-ayah" : "page-edge-last-ayah"}
                arabic={ayah.arabic}
                caption={caption}
                fontScale={settings.fontScale}
              />
            </View>
          );
        })}
      </Suspense>
      <EdgeNavigation
        unit={kind}
        count={items.length}
        position={position}
        onSelect={(next) => {
          setSelected(items[next].key);
          scroll.current?.scrollTo({ y: 0, animated: false });
        }}
      />
      {related.length > 1 && (
        <View style={styles.edge}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Bu sayfadaki sureler</Text>
          <SurahList data={data} items={related} order={order} />
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 20, paddingBottom: 28 },
  tabs: { flexDirection: "row", borderBottomWidth: StyleSheet.hairlineWidth, marginBottom: 14 },
  tab: { flex: 1, alignItems: "center", justifyContent: "center", minHeight: 46, borderBottomWidth: 3 },
  tabText: { fontWeight: "700", fontSize: 15 },
  hint: { marginTop: 6, fontSize: 13, lineHeight: 19 },
  sectionTitle: { fontSize: 17, fontWeight: "700" },
  surahs: { marginTop: 14, gap: 10 },
  columns: { flexDirection: "row", alignItems: "center", paddingHorizontal: 10, gap: 4 },
  cell: { flex: 1, minWidth: 0 },
  nameCell: { flex: 1.35 },
  arrow: { width: 16 },
  label: { fontSize: 12, fontWeight: "600" },
  entry: { borderWidth: 1, borderRadius: 16, paddingVertical: 12, minHeight: 64 },
  name: { fontSize: 15, fontWeight: "700" },
  meta: { fontSize: 11, marginTop: 3 },
  value: { fontSize: 14, fontWeight: "500", lineHeight: 20 },
  edge: { marginTop: 22 },
  edgeTitle: { marginBottom: 10, fontSize: 18, fontWeight: "800" },
  location: { marginTop: -6, marginBottom: 10, fontSize: 15, fontWeight: "600" },
});
