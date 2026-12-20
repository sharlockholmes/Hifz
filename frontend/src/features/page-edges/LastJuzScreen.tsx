import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ScreenHeader } from "@/src/components/Common";
import { useTheme } from "@/src/context/ThemeContext";
import { LAST_JUZ_DISPLAY_PAGES, LAST_JUZ_SURAH_COUNT } from "@/src/features/page-edges/config";
import { EdgeNavigation } from "@/src/features/page-edges/EdgeControls";
import { PageGrid } from "@/src/features/page-edges/PageGrid";
import type { LastJuzEntry } from "@/src/features/page-edges/last-juz";
import { useNavigationLock } from "@/src/hooks/use-navigation-lock";
import { RESPONSIVE_SCREEN_CONTENT } from "@/src/theme/layout";

type Catalog = typeof import("./last-juz");
const AyahCard = lazy(async () => ({ default: (await import("@/src/components/AyahCard")).AyahCard }));

export function LastJuzScreen({ target }: { target?: string }) {
  const { colors } = useTheme();
  const router = useRouter();
  const back = () => router.canGoBack() ? router.back() : router.replace("/page-edges" as never);
  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      {target === undefined ? <Index back={back} /> : <CatalogContent target={target} back={back} />}
    </SafeAreaView>
  );
}

// Page numbers can render immediately. Only surahs and verse details need the Quran index.
let cachedCatalog: Catalog | undefined;

function CatalogContent({ target, back }: { target?: string; back: () => void }) {
  const { colors } = useTheme();
  const [data, setData] = useState<Catalog | null | undefined>(cachedCatalog);
  useEffect(() => {
    if (data !== undefined) return;
    let active = true;
    void import("./last-juz")
      .then((catalog) => {
        cachedCatalog = catalog;
        if (active) setData(catalog);
      })
      .catch(() => { if (active) setData(null); });
    return () => { active = false; };
  }, [data]);

  if (data === undefined) return <ActivityIndicator style={styles.screen} color={colors.primary} />;
  if (!data) return target === undefined
    ? <Text style={[styles.hint, { color: colors.textSecondary }]}>Sureler yüklenemedi.</Text>
    : <ScreenHeader title="30. cüz yüklenemedi." onBack={back} />;
  return target === undefined
    ? <SurahList data={data} items={data.surahs} />
    : <Detail key={target} target={target} data={data} back={back} />;
}

type ContentProps = { data: Catalog; back: () => void };

function useOpenEntry() {
  const router = useRouter();
  const { isNavigating, pendingKey, runNavigation } = useNavigationLock();
  function openEntry(key: string) {
    const pending = key.startsWith("sure-") ? key : "page-" + key;
    runNavigation(pending, () => router.push({
      pathname: "/page-edges/[juz]/[page]",
      params: { juz: "30", page: key },
    } as never));
  }
  return { isNavigating, pendingKey, openEntry };
}

function Index({ back }: { back: () => void }) {
  const { colors } = useTheme();
  const [kind, setKind] = useState<LastJuzEntry["kind"]>("page");
  const { isNavigating, pendingKey, openEntry } = useOpenEntry();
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
              {key === "page" ? `Sayfalar (${LAST_JUZ_DISPLAY_PAGES.length})` : `Sureler (${LAST_JUZ_SURAH_COUNT})`}
            </Text>
          </Pressable>
        ))}
      </View>
      {kind === "page" ? (
        <PageGrid
          juz={30}
          pages={LAST_JUZ_DISPLAY_PAGES}
          order="normal"
          pendingKey={pendingKey}
          isNavigating={isNavigating}
          onSelect={(page) => openEntry(String(page))}
        />
      ) : (
        <>
          <Text style={[styles.hint, { color: colors.textSecondary }]}>
            Sayfa numaraları cüzün başından itibaren verilir.
          </Text>
          <CatalogContent back={back} />
        </>
      )}
    </ScrollView>
  );
}

function SurahList({ data, items }: { data: Catalog; items: LastJuzEntry[] }) {
  const { colors } = useTheme();
  const { isNavigating, pendingKey, openEntry } = useOpenEntry();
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

function Detail({ data, target, back }: ContentProps & { target: string }) {
  const { colors, settings } = useTheme();
  const scroll = useRef<ScrollView>(null);
  const kind = target.startsWith("sure-") ? "surah" : "page";
  const [selected, setSelected] = useState(target);
  const items = kind === "page" ? data.pages : data.surahs;
  const position = items.findIndex((item) => item.key === selected);
  const entry = items[position];
  if (!entry) return <ScreenHeader title="Kayıt bulunamadı." onBack={back} />;
  const isPage = kind === "page";
  const unit = isPage ? "Sayfa" : "Sure";
  const related = isPage ? data.surahsOnPage(entry.first.page) : [];
  return (
    <ScrollView
      ref={scroll}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[styles.content, RESPONSIVE_SCREEN_CONTENT]}
    >
      <ScreenHeader
        title={"30. Cüz — " + (isPage ? entry.key + ". Sayfa" : entry.title)}
        subtitle={entry.subtitle}
        onBack={back}
      />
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
          <SurahList data={data} items={related} />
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
