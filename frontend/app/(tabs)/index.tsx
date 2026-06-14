import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import { Card } from "@/src/components/Card";
import { StatChip } from "@/src/components/Common";
import { ProgressBar } from "@/src/components/ProgressBar";
import { useTheme } from "@/src/context/ThemeContext";
import { QUIZ_MODES, getModeMeta } from "@/src/data/quiz-modes";
import { InProgressSession, SessionResult } from "@/src/types";
import {
  AggregateStats,
  computeAggregate,
  getLastSession,
  loadDailyStats,
  loadInProgress,
} from "@/src/utils/progress";

const { width } = Dimensions.get("window");
const GUTTER = 12;
const COL_W = (width - 24 * 2 - GUTTER) / 2;

const DAILY_GOAL = 20;

export default function Home() {
  const { colors, mode } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [agg, setAgg] = useState<AggregateStats | null>(null);
  const [last, setLast] = useState<SessionResult | null>(null);
  const [inProgress, setInProgress] = useState<InProgressSession | null>(null);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const daily = await loadDailyStats();
        setAgg(computeAggregate(daily));
        setLast(await getLastSession());
        setInProgress(await loadInProgress());
      })();
    }, []),
  );

  const todayProgress = agg ? Math.min(1, agg.today.total / DAILY_GOAL) : 0;
  const resumeMode = inProgress?.mode;
  const resumeMeta = resumeMode ? getModeMeta(resumeMode) : null;
  const resumeQuestion = inProgress ? inProgress.idx + 1 : 0;
  const resumeTotal = inProgress?.questions.length || 0;

  return (
    <SafeAreaView
      edges={["top"]}
      style={[styles.safe, { backgroundColor: colors.background }]}
      testID="home-screen"
    >
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[styles.scroll, { paddingBottom: 32 + insets.bottom + 60 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Greeting */}
        <View style={styles.greetingRow}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.eyebrow, { color: colors.secondary }]}>HAFIZLIK</Text>
            <Text style={[styles.greeting, { color: colors.textPrimary }]}>
              Esselamü Aleyküm
            </Text>
            <Text style={[styles.subGreeting, { color: colors.textSecondary }]}>
              Bugün hafızanı pekiştirme zamanı.
            </Text>
          </View>
          <View
            style={[
              styles.streakBadge,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Ionicons name="flame" size={16} color={colors.secondary} />
            <Text style={[styles.streakText, { color: colors.textPrimary }]}>
              {agg?.streak ?? 0} gün
            </Text>
          </View>
        </View>

        {/* Daily progress card */}
        <LinearGradient
          colors={
            mode === "dark"
              ? [colors.primary, "#0d2e19"]
              : ["#105D26", "#0C4A1E"]
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroCard}
        >
          <View style={styles.heroTop}>
            <View>
              <Text style={styles.heroEyebrow}>BUGÜNKÜ HEDEF</Text>
              <Text style={styles.heroTitle}>
                {agg?.today.total ?? 0} / {DAILY_GOAL} soru
              </Text>
            </View>
            <View style={styles.heroIcon}>
              <Ionicons name="trophy" size={22} color="#fff" />
            </View>
          </View>

          <View style={styles.heroBar}>
            <View style={[styles.heroBarTrack, { backgroundColor: "rgba(255,255,255,0.18)" }]}>
              <View
                style={{
                  height: 10,
                  width: `${todayProgress * 100}%`,
                  backgroundColor: colors.secondary,
                  borderRadius: 5,
                }}
              />
            </View>
            <Text style={styles.heroPct}>{Math.round(todayProgress * 100)}%</Text>
          </View>

          <View style={styles.heroStatsRow}>
            <View>
              <Text style={styles.heroMini}>Doğru</Text>
              <Text style={styles.heroBig}>{agg?.today.correct ?? 0}</Text>
            </View>
            <View>
              <Text style={styles.heroMini}>Yanlış</Text>
              <Text style={styles.heroBig}>{agg?.today.wrong ?? 0}</Text>
            </View>
            <View>
              <Text style={styles.heroMini}>İsabet</Text>
              <Text style={styles.heroBig}>
                {agg && agg.today.total > 0
                  ? Math.round((agg.today.correct / agg.today.total) * 100)
                  : 0}
                %
              </Text>
            </View>
          </View>
        </LinearGradient>

        {/* Quick actions */}
        <View style={styles.quickRow}>
          <TouchableOpacity
            testID="quick-continue-btn"
            disabled={!inProgress}
            onPress={() => {
              if (inProgress) {
                router.push({
                  pathname: "/quiz/[mode]",
                  params: {
                    mode: inProgress.isMistakesOnly ? "mistakes-only" : inProgress.mode,
                  },
                });
              }
            }}
            style={[
              styles.quickBtn,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                opacity: inProgress ? 1 : 0.55,
              },
            ]}
          >
            <Ionicons name="play-circle" size={22} color={colors.primary} />
            <Text style={[styles.quickText, { color: colors.textPrimary }]} numberOfLines={1}>
              Devam Et
            </Text>
            <Text style={[styles.quickSub, { color: colors.textSecondary }]} numberOfLines={1}>
              {inProgress && resumeMeta
                ? `${resumeMeta.shortTitle} · ${resumeQuestion}/${resumeTotal}`
                : "Yarım soru yok"}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            testID="quick-exam-btn"
            onPress={() => router.push("/exam")}
            style={[
              styles.quickBtn,
              { backgroundColor: colors.primary, borderColor: colors.primary },
            ]}
          >
            <Ionicons name="ribbon" size={22} color="#fff" />
            <Text style={[styles.quickText, { color: "#fff" }]} numberOfLines={1}>
              Sınav Modu
            </Text>
            <Text style={[styles.quickSub, { color: "rgba(255,255,255,0.7)" }]} numberOfLines={1}>
              Süreli, 15 soru
            </Text>
          </TouchableOpacity>
        </View>

        {/* Quick stat chips */}
        <View style={styles.chipsRow}>
          <StatChip
            icon="checkmark-done"
            value={agg?.correct ?? 0}
            label="Toplam Doğru"
            accent="primary"
            testID="chip-total-correct"
          />
          <View style={{ width: 10 }} />
          <StatChip
            icon="trending-up"
            value={`${agg?.accuracy ?? 0}%`}
            label="İsabet Oranı"
            accent="gold"
            testID="chip-accuracy"
          />
        </View>

        {/* Modes header */}
        <View style={styles.sectionHead}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Çalışma Modları
          </Text>
          <Text style={[styles.sectionMore, { color: colors.textSecondary }]}>8 mod</Text>
        </View>

        {/* Bento grid */}
        <View style={styles.bento}>
          {QUIZ_MODES.map((m) => {
            const isFull = m.span === 2;
            const isGold = m.accent === "gold";
            const isPrimary = m.accent === "primary";
            const bg = isPrimary
              ? colors.primary
              : isGold
                ? colors.secondary
                : colors.surface;
            const textColor =
              isPrimary || isGold ? "#fff" : colors.textPrimary;
            const subTextColor =
              isPrimary || isGold ? "rgba(255,255,255,0.8)" : colors.textSecondary;

            return (
              <TouchableOpacity
                key={m.key}
                testID={`mode-card-${m.key}`}
                activeOpacity={0.88}
                onPress={() => {
                  router.push({ pathname: "/quiz/[mode]", params: { mode: m.key } });
                }}
                style={[
                  styles.modeCard,
                  {
                    width: isFull ? "100%" : COL_W,
                    backgroundColor: bg,
                    borderColor: isPrimary || isGold ? bg : colors.border,
                  },
                ]}
              >
                <View
                  style={[
                    styles.modeIconWrap,
                    {
                      backgroundColor:
                        isPrimary || isGold ? "rgba(255,255,255,0.2)" : colors.surfaceSecondary,
                    },
                  ]}
                >
                  <Ionicons name={m.icon as never} size={20} color={textColor} />
                </View>
                <Text style={[styles.modeTitle, { color: textColor }]} numberOfLines={2}>
                  {m.title}
                </Text>
                <Text
                  style={[styles.modeDesc, { color: subTextColor }]}
                  numberOfLines={isFull ? 2 : 2}
                >
                  {m.description}
                </Text>
                <View style={styles.modeFooter}>
                  <Text style={[styles.modeCta, { color: textColor }]}>Başla</Text>
                  <Ionicons name="arrow-forward" size={14} color={textColor} />
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Last session summary */}
        {last ? (
          <Card style={{ marginTop: 8 }} testID="last-session-card">
            <Text style={[styles.eyebrow, { color: colors.secondary }]}>SON OTURUM</Text>
            <Text style={[styles.lastTitle, { color: colors.textPrimary }]}>
              {last.mode === "exam" ? "Sınav" : QUIZ_MODES.find((q) => q.key === last.mode)?.title || last.mode}
            </Text>
            <View style={{ height: 10 }} />
            <ProgressBar
              value={last.total > 0 ? last.correct / last.total : 0}
              label={`${last.correct} doğru / ${last.total} toplam`}
              goldFill
            />
          </Card>
        ) : null}

        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 32 },
  greetingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 18,
    gap: 10,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
  greeting: {
    fontSize: 26,
    fontWeight: "700",
    marginTop: 4,
    letterSpacing: -0.5,
  },
  subGreeting: {
    fontSize: 13,
    marginTop: 2,
  },
  streakBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  streakText: { fontSize: 12, fontWeight: "700" },
  heroCard: {
    borderRadius: 22,
    padding: 20,
    marginBottom: 16,
  },
  heroTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  heroEyebrow: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  heroTitle: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "700",
    marginTop: 4,
  },
  heroIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.15)",
  },
  heroBar: {
    marginTop: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  heroBarTrack: {
    flex: 1,
    height: 10,
    borderRadius: 5,
    overflow: "hidden",
  },
  heroPct: { color: "#fff", fontSize: 13, fontWeight: "700", width: 42, textAlign: "right" },
  heroStatsRow: {
    marginTop: 18,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  heroMini: {
    color: "rgba(255,255,255,0.6)",
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  heroBig: { color: "#fff", fontSize: 20, fontWeight: "700", marginTop: 2 },
  quickRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
  },
  quickBtn: {
    flex: 1,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    minHeight: 84,
  },
  quickText: {
    fontWeight: "700",
    fontSize: 15,
    marginTop: 8,
  },
  quickSub: {
    fontSize: 11,
    marginTop: 2,
  },
  chipsRow: {
    flexDirection: "row",
    marginBottom: 22,
  },
  sectionHead: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: -0.3,
  },
  sectionMore: {
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  bento: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: GUTTER,
    marginBottom: 16,
  },
  modeCard: {
    minHeight: 130,
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
    justifyContent: "space-between",
  },
  modeIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  modeTitle: {
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: -0.2,
  },
  modeDesc: {
    fontSize: 11.5,
    marginTop: 4,
    lineHeight: 16,
  },
  modeFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 12,
  },
  modeCta: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  lastTitle: {
    fontSize: 17,
    fontWeight: "700",
    marginTop: 6,
  },
});
