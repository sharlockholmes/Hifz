import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import { Card } from "@/src/components/Card";
import { StatChip } from "@/src/components/Common";
import { ProgressBar } from "@/src/components/ProgressBar";
import { TourHighlight } from "@/src/components/TourHighlight";
import { useTheme } from "@/src/context/ThemeContext";
import { useNavigationLock } from "@/src/hooks/use-navigation-lock";
import { QUIZ_MODES, getModeMeta } from "@/src/data/quiz-modes";
import { t } from "@/src/i18n";
import { InProgressSession, SessionResult } from "@/src/types";
import {
  RESPONSIVE_CONTENT_MAX_WIDTH,
  RESPONSIVE_SCREEN_CONTENT,
  TAB_SCREEN_CONTENT_BOTTOM_PADDING,
} from "@/src/theme/layout";
import { rangeBadgeLabel } from "@/src/utils/range-badge-label";
import {
  AggregateStats,
  computeAggregate,
  getLastSession,
  loadDailyStats,
  loadInProgress,
} from "@/src/utils/progress";

const GUTTER = 12;
const SCREEN_HORIZONTAL_PADDING = 20;

const DAILY_GOAL = 20;

export default function Home() {
  const { colors, mode, settings, walkthroughVisible, walkthroughStep, walkthroughPending, startWalkthrough } = useTheme();
  const router = useRouter();
  const { isNavigating, pendingKey, runNavigation } = useNavigationLock();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [agg, setAgg] = useState<AggregateStats | null>(null);
  const [last, setLast] = useState<SessionResult | null>(null);
  const [inProgress, setInProgress] = useState<InProgressSession | null>(null);
  const tourStartRequested = useRef(false);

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

  const requestTourStart = useCallback(() => {
    if (!walkthroughPending || tourStartRequested.current) return;
    tourStartRequested.current = true;
    requestAnimationFrame(startWalkthrough);
  }, [startWalkthrough, walkthroughPending]);

  useEffect(() => { if (!walkthroughPending) tourStartRequested.current = false; }, [walkthroughPending]);
  useFocusEffect(useCallback(() => { requestTourStart(); }, [requestTourStart]));
  const onHomeLayout = requestTourStart;

  const isTourStep = (step: number) => walkthroughVisible && walkthroughStep === step;

  const todayProgress = agg ? Math.min(1, agg.today.total / DAILY_GOAL) : 0;
  const resumeMode = inProgress?.mode;
  const resumeMeta = resumeMode ? getModeMeta(resumeMode) : null;
  const resumeQuestion = inProgress ? inProgress.idx + 1 : 0;
  const resumeTotal = inProgress?.questions.length || 0;
  const isDark = mode === "dark";
  const heroTextColor = isDark ? colors.textPrimary : colors.textOnPrimary;
  const heroSubtextColor = isDark ? colors.textSecondary : colors.textOnPrimary;
  const responsiveContentWidth = Math.min(
    width - insets.left - insets.right,
    RESPONSIVE_CONTENT_MAX_WIDTH,
  );
  const modeColumnWidth =
    (responsiveContentWidth - SCREEN_HORIZONTAL_PADDING * 2 - GUTTER) / 2;

  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      style={[styles.safe, { backgroundColor: colors.background }]}
      testID="home-screen"
      onLayout={onHomeLayout}
    >
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[styles.scroll, RESPONSIVE_SCREEN_CONTENT]}
        showsVerticalScrollIndicator={false}
      >
        {/* Greeting */}
        <View style={styles.greetingRow}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.greeting, { color: colors.primary }]}>{t("greeting.eyebrow")}</Text>
            <Text style={[styles.subGreeting, { color: colors.textSecondary }]}>
              {t("greeting.subtitle")}
            </Text>
          </View>
          <View
            style={[
              styles.streakBadge,
              {
                backgroundColor: colors.warning + "1A",
                borderColor: colors.warning + "99",
                shadowColor: colors.warning + "33",
                shadowOffset: { width: 0, height: 4 },
                shadowRadius: 12,
                shadowOpacity: 1,
                elevation: 4,
              },
            ]}
          >
            <Ionicons name="flame" size={16} color={colors.warning} />
            <Text style={[styles.streakText, { color: colors.warning }]}>
              {t("greeting.streakDays", { count: agg?.streak ?? 0 })}
            </Text>
          </View>
        </View>

        {/* Active memorization range badge */}
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={`${t("home.rangeBadgePrefix")} ${rangeBadgeLabel(settings.memorizationRange, settings.revisionCycle)}`}
          testID="home-range-badge"
          accessibilityState={{ busy: pendingKey === "memorization-range", disabled: isNavigating }}
          disabled={isNavigating}
          onPress={() => runNavigation("memorization-range", () => router.push("/settings/memorization-range" as never))}
          activeOpacity={0.85}
          style={[
            styles.rangeBadge,
            {
              backgroundColor: colors.surfaceElevated,
              borderColor: pendingKey === "memorization-range" ? colors.primary : colors.borderStrong,
              shadowColor: mode === "dark" ? "#000" : "#0a1d12",
              shadowOffset: { width: 0, height: 4 },
              shadowRadius: 10,
              shadowOpacity: mode === "dark" ? 0.4 : 0.05,
              elevation: 3,
            },
            isTourStep(0) && styles.tourTarget,
          ]}
        >
          <TourHighlight active={isTourStep(0)} />
          <Ionicons name="compass" size={16} color={colors.secondaryAccent} />
          <Text
            style={[styles.rangeBadgeText, { color: colors.textPrimary }]}
            numberOfLines={1}
          >
            <Text style={{ color: colors.textSecondary, fontWeight: "600" }}>
              {t("home.rangeBadgePrefix")}
            </Text>
            {"  "}
            {rangeBadgeLabel(settings.memorizationRange, settings.revisionCycle)}
          </Text>
          <Ionicons name="chevron-forward" size={14} color={colors.textSecondary} />
        </TouchableOpacity>

        {/* Daily progress card */}
        <LinearGradient
          colors={[colors.gradientHeroFrom, colors.gradientHeroTo]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.heroCard,
            {
              // Soft coloured glow behind the hero card so it feels premium
              // on the darker background. iOS honours shadow*; Android uses
              // `elevation` which we already set for elevated cards.
              shadowColor: colors.glowPrimary,
              shadowOffset: { width: 0, height: 10 },
              shadowRadius: 24,
              shadowOpacity: 1,
              elevation: 8,
              borderColor: isDark ? colors.border : "transparent",
              borderWidth: isDark ? 1 : 0,
            },
          ]}
        >
          <View style={styles.heroTop}>
            <View>
              <Text style={[styles.heroEyebrow, { color: heroSubtextColor }]}>{t("home.dailyGoalEyebrow")}</Text>
              <Text style={[styles.heroTitle, { color: heroTextColor }]}>
                {t("home.dailyGoal", { done: agg?.today.total ?? 0, goal: DAILY_GOAL })}
              </Text>
            </View>
            <View style={[styles.heroIcon, { backgroundColor: isDark ? colors.primaryMuted : colors.textOnPrimary + "26" }]}>
              <Ionicons name="trophy" size={22} color={isDark ? colors.primary : colors.textOnPrimary} />
            </View>
          </View>

          <View style={styles.heroBar}>
            <View style={[styles.heroBarTrack, { backgroundColor: isDark ? colors.surface : colors.textOnPrimary + "2E" }]}>
              <View
                style={{
                  height: 10,
                  width: `${todayProgress * 100}%`,
                  backgroundColor: isDark ? colors.primary : colors.secondary,
                  borderRadius: 5,
                }}
              />
            </View>
            <Text style={[styles.heroPct, { color: isDark ? colors.primary : heroTextColor }]}>{Math.round(todayProgress * 100)}%</Text>
          </View>

          <View style={styles.heroStatsRow}>
            <View>
              <Text style={[styles.heroMini, { color: heroSubtextColor }]}>{t("home.correct")}</Text>
              <Text style={[styles.heroBig, { color: isDark ? colors.primary : heroTextColor }]}>{agg?.today.correct ?? 0}</Text>
            </View>
            <View>
              <Text style={[styles.heroMini, { color: heroSubtextColor }]}>{t("home.wrong")}</Text>
              <Text style={[styles.heroBig, { color: isDark ? colors.error : heroTextColor }]}>{agg?.today.wrong ?? 0}</Text>
            </View>
            <View>
              <Text style={[styles.heroMini, { color: heroSubtextColor }]}>{t("home.accuracy")}</Text>
              <Text style={[styles.heroBig, { color: heroTextColor }]}>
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
            disabled={!inProgress || isNavigating}
            accessibilityState={{ busy: pendingKey === "resume", disabled: !inProgress || isNavigating }}
            onPress={() => {
              if (inProgress) {
                runNavigation("resume", () => router.push({
                  pathname: "/quiz/[mode]",
                  params: {
                    mode: inProgress.isMistakesOnly ? "mistakes-only" : inProgress.mode,
                  },
                }));
              }
            }}
            style={[
              styles.quickBtn,
              {
                backgroundColor: colors.surfaceElevated,
                borderColor: colors.borderStrong,
                opacity: inProgress ? (isNavigating && pendingKey !== "resume" ? 0.62 : 1) : 0.55,
                shadowColor: mode === "dark" ? "#000" : "#0a1d12",
                shadowOffset: { width: 0, height: 6 },
                shadowRadius: 14,
                shadowOpacity: mode === "dark" ? 0.45 : 0.06,
                elevation: 4,
              },
            ]}
          >
            <Ionicons name="play-circle" size={22} color={colors.primary} />
            <Text style={[styles.quickText, { color: colors.textPrimary }]} numberOfLines={1}>
              {t("home.quickContinue")}
            </Text>
            <Text style={[styles.quickSub, { color: colors.textSecondary }]} numberOfLines={1}>
              {inProgress && resumeMeta
                ? `${resumeMeta.shortTitle} · ${resumeQuestion}/${resumeTotal}`
                : t("home.noResumeAvailable")}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            testID="quick-exam-btn"
            disabled={isNavigating}
            accessibilityState={{ busy: pendingKey === "exam", disabled: isNavigating }}
            onPress={() => runNavigation("exam", () => router.push("/exam"))}
            style={[
              styles.quickBtn,
              {
                backgroundColor: isDark ? colors.card : colors.primary,
                ...(isTourStep(1) ? styles.tourTarget : {}),
                borderColor: isDark ? colors.secondaryAccent : colors.primary,
                shadowColor: colors.glowPrimary,
                shadowOffset: { width: 0, height: 8 },
                shadowRadius: 20,
                shadowOpacity: 1,
                elevation: 6,
                opacity: isNavigating && pendingKey !== "exam" ? 0.62 : 1,
              },
            ]}
          >
            <TourHighlight active={isTourStep(1)} />
            <Ionicons name="ribbon" size={22} color={isDark ? colors.secondaryAccent : colors.textOnPrimary} />
            <Text style={[styles.quickText, { color: isDark ? colors.textPrimary : colors.textOnPrimary }]} numberOfLines={1}>
              {t("home.quickExam")}
            </Text>
            <Text style={[styles.quickSub, { color: isDark ? colors.textSecondary : colors.textOnPrimary, opacity: 0.74 }]} numberOfLines={1}>
              {t("home.quickExamSub")}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Quick stat chips */}
        <View style={styles.chipsRow}>
          <StatChip
            icon="checkmark-done"
            value={agg?.correct ?? 0}
            label={t("home.chipTotalCorrect")}
            accent="primary"
            testID="chip-total-correct"
          />
          <View style={{ width: 10 }} />
          <StatChip
            icon="trending-up"
            value={`${agg?.accuracy ?? 0}%`}
            label={t("home.chipAccuracy")}
            accent="gold"
            testID="chip-accuracy"
          />
        </View>

        {/* Modes header */}
        <View style={styles.sectionHead}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            {t("home.modesTitle")}
          </Text>
          <Text style={[styles.sectionMore, { color: colors.textSecondary }]}>
            {t("home.modesBadge")}
          </Text>
        </View>

        {/* Bento grid */}
        <View style={[styles.bento, isTourStep(2) && styles.tourTarget]}>
          <TourHighlight active={isTourStep(2)} />
          {QUIZ_MODES.map((m) => {
            const isFull = m.span === 2;
            const isGold = m.accent === "gold";
            const isPrimary = m.accent === "primary";
            const bg = isDark
              ? colors.card
              : isPrimary
                ? colors.primary
                : isGold
                  ? colors.secondary
                  : colors.surface;
            const textColor = isDark
              ? colors.textPrimary
              : isPrimary
                ? colors.textOnPrimary
                : isGold
                  ? colors.textOnAccent
                  : colors.textPrimary;
            const subTextColor = isDark
              ? colors.textSecondary
              : isPrimary
                ? colors.textOnPrimary
                : isGold
                  ? colors.textOnAccent
                  : colors.textSecondary;
            const iconColor = isDark ? colors.primary : textColor;
            const modeAccent = colors.modeAccents[m.key];
            const ctaColor = isDark ? colors.primary : textColor;

            return (
              <TouchableOpacity
                key={m.key}
                testID={`mode-card-${m.key}`}
                activeOpacity={0.88}
                disabled={isNavigating}
                accessibilityState={{ busy: pendingKey === `mode-${m.key}`, disabled: isNavigating }}
                onPress={() => {
                  runNavigation(`mode-${m.key}`, () => router.push({
                    pathname: "/quiz/[mode]",
                    params: { mode: m.key },
                  }));
                }}
                style={[
                  styles.modeCard,
                  {
                    width: isFull ? "100%" : modeColumnWidth,
                    backgroundColor: bg,
                    borderColor: pendingKey === `mode-${m.key}`
                      ? colors.primary
                      : isDark
                        ? colors.border
                        : isPrimary || isGold
                          ? bg
                          : colors.border,
                    opacity: isNavigating && pendingKey !== `mode-${m.key}` ? 0.62 : 1,
                  },
                ]}
              >
                <View
                  style={[
                    styles.modeIconWrap,
                    {
                      backgroundColor:
                        isDark
                          ? modeAccent + "22"
                          : isPrimary || isGold
                            ? "rgba(255,255,255,0.2)"
                            : colors.surfaceSecondary,
                    },
                  ]}
                >
                  <Ionicons name={m.icon as never} size={20} color={isDark ? modeAccent : iconColor} />
                </View>
                <Text style={[styles.modeTitle, { color: textColor }]} numberOfLines={2}>
                  {m.title}
                </Text>
                <Text
                  style={[styles.modeDesc, { color: subTextColor, opacity: !isDark && (isPrimary || isGold) ? 0.76 : 1 }]}
                  numberOfLines={isFull ? 2 : 2}
                >
                  {m.description}
                </Text>
                <View style={styles.modeFooter}>
                  <Text style={[styles.modeCta, { color: ctaColor }]}>{t("home.modeStart")}</Text>
                  <Ionicons name="arrow-forward" size={14} color={ctaColor} />
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Last session summary */}
        {last ? (
          <Card style={{ marginTop: 8 }} testID="last-session-card">
            <Text style={[styles.eyebrow, { color: colors.primary }]}>{t("home.lastSessionEyebrow")}</Text>
            <Text style={[styles.lastTitle, { color: colors.textPrimary }]}>
              {last.mode === "exam" ? t("exam.title") : QUIZ_MODES.find((q) => q.key === last.mode)?.title || last.mode}
            </Text>
            <View style={{ height: 10 }} />
            <ProgressBar
              value={last.total > 0 ? last.correct / last.total : 0}
              label={t("home.lastSessionSummary", { correct: last.correct, total: last.total })}
              goldFill
            />
          </Card>
        ) : null}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 20, paddingBottom: TAB_SCREEN_CONTENT_BOTTOM_PADDING },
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
  rangeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 14,
  },
  rangeBadgeText: {
    flex: 1,
    fontSize: 13,
    fontWeight: "700",
  },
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
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  heroTitle: {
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
  heroPct: { fontSize: 13, fontWeight: "700", width: 42, textAlign: "right" },
  heroStatsRow: {
    marginTop: 18,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  heroMini: {
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  heroBig: { fontSize: 20, fontWeight: "700", marginTop: 2 },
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
  tourTarget: { position: "relative" },
  lastTitle: {
    fontSize: 17,
    fontWeight: "700",
    marginTop: 6,
  },
});
