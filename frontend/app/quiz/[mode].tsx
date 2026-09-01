import Ionicons from "@expo/vector-icons/Ionicons";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import { AyahCard } from "@/src/components/AyahCard";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { ScreenHeader } from "@/src/components/Common";
import { OptionButton } from "@/src/components/OptionButton";
import { ProgressBar } from "@/src/components/ProgressBar";
import { useTheme } from "@/src/context/ThemeContext";
import { RESPONSIVE_SCREEN_CONTENT } from "@/src/theme/layout";
import { AYAH_BY_ID, pageWithinJuz } from "@/src/data/ayahs";
import { getModeMeta } from "@/src/data/quiz-modes";
import { useMemorizationScope } from "@/src/hooks/use-memorization-scope";
import { t } from "@/src/i18n";
import { useNavigationLock } from "@/src/hooks/use-navigation-lock";
import { Answer, InProgressSession, Question, QuizMode, SessionResult } from "@/src/types";
import {
  addAnswerToStats,
  addMistake,
  clearInProgress,
  loadInProgress,
  loadMistakes,
  loadRecentKeys,
  pushRecentKeys,
  removeMistake,
  saveInProgress,
  saveSession,
} from "@/src/utils/progress";
import { generateQuiz, questionKey } from "@/src/utils/quiz-generator";
import { rangeBadgeLabel } from "@/src/utils/memorization-range";

const QUESTIONS_PER_SESSION = 10;

/**
 * Hafız-friendly answer insight block.
 * Shows Sure / Ayet / Cüz / Sayfa on the referenced ayah plus the active
 * Ezber Aralığı context — so the student sees not just where the ayah
 * lives in the Mushaf but how it maps to their current revision scope.
 */
interface AnswerInsightProps {
  ayahId: string;
  memorizationRangeLabel: string;
  colors: { textPrimary: string; textSecondary: string; border: string };
}
function AnswerInsight({ ayahId, memorizationRangeLabel, colors }: AnswerInsightProps) {
  const ayah = AYAH_BY_ID.get(ayahId);
  if (!ayah) return null;
  const relPage = pageWithinJuz(ayah.page, ayah.juz);
  const rows: Array<{ label: string; value: string }> = [
    { label: "Sure", value: ayah.surahName },
    { label: "Ayet", value: String(ayah.ayahNumber) },
    { label: "Cüz", value: `${ayah.juz}` },
    { label: "Sayfa", value: `${ayah.page} (Cüzün ${relPage}. Sayfası)` },
    { label: "Ezber Aralığı", value: memorizationRangeLabel },
  ];
  return (
    <View style={insightStyles.wrap}>
      {rows.map((r, i) => (
        <View
          key={r.label}
          style={[
            insightStyles.row,
            i < rows.length - 1 ? { borderBottomColor: colors.border, borderBottomWidth: 1 } : null,
          ]}
        >
          <Text style={[insightStyles.label, { color: colors.textSecondary }]}>{r.label}</Text>
          <Text
            style={[insightStyles.value, { color: colors.textPrimary }]}
            numberOfLines={2}
            ellipsizeMode="tail"
          >
            {r.value}
          </Text>
        </View>
      ))}
    </View>
  );
}

const insightStyles = StyleSheet.create({
  wrap: {
    marginTop: 8,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 6,
    gap: 12,
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.4,
    textTransform: "uppercase",
    flexShrink: 0,
  },
  value: {
    fontSize: 13,
    fontWeight: "600",
    textAlign: "right",
    flex: 1,
  },
});

function buildMistakeQuestion(m: Answer): Question {
  return {
    id: m.questionId,
    mode: m.mode,
    ayahId: m.ayahId,
    prompt: m.prompt,
    options: m.options,
    correctIndex: m.correctIndex,
  };
}

export default function QuizScreen() {
  const { mode } = useLocalSearchParams<{ mode: string }>();
  const router = useRouter();
  const { isNavigating, pendingKey, runNavigation } = useNavigationLock();
  const { colors, settings } = useTheme();
  const insets = useSafeAreaInsets();
  const scope = useMemorizationScope();
  const scrollRef = useRef<ScrollView>(null);

  const isMistakes = mode === "mistakes-only";
  const quizMode = (isMistakes ? "continue" : (mode as QuizMode)) || "continue";
  const meta = isMistakes
    ? { title: t("quiz.mistakesTitle"), shortTitle: t("quiz.mistakesShort") }
    : getModeMeta(quizMode);

  const [questions, setQuestions] = useState<Question[]>([]);
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [done, setDone] = useState(false);
  const [ready, setReady] = useState(false);
  const startedAtRef = useRef<number>(Date.now());
  const answersRef = useRef<Answer[]>([]);

  // Initial load — supports resume from saved in-progress session
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const existing = await loadInProgress();
      const sameMode =
        existing &&
        existing.mode === quizMode &&
        existing.isMistakesOnly === isMistakes &&
        existing.idx < existing.questions.length;

      if (sameMode && existing) {
        // Resume!
        if (cancelled) return;
        setQuestions(existing.questions);
        setIdx(existing.idx);
        setCorrectCount(existing.correctCount);
        setWrongCount(existing.wrongCount);
        answersRef.current = existing.answers;
        startedAtRef.current = existing.startedAt;
        setReady(true);
        return;
      }

      // Fresh session — clear any unrelated in-progress
      if (existing) await clearInProgress();

      if (isMistakes) {
        const m = await loadMistakes();
        const qs = m.slice(0, QUESTIONS_PER_SESSION).map(buildMistakeQuestion);
        if (cancelled) return;
        setQuestions(qs);
      } else {
        const avoid = await loadRecentKeys();
        // Yield to the UI thread so the loader can render BEFORE the
        // (potentially expensive) quiz generation blocks the JS thread.
        await new Promise((resolve) => setTimeout(resolve, 0));
        if (cancelled) return;
        const qs = generateQuiz(
          quizMode,
          QUESTIONS_PER_SESSION,
          avoid,
          scope,
          { strict: settings.strictDistractors },
        );
        if (cancelled) return;
        setQuestions(qs);
      }
      if (cancelled) return;
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const current = questions[idx];

  // Persist in-progress whenever idx/counts change
  const persistInProgress = useCallback(
    async (overrideIdx?: number) => {
      if (questions.length === 0 || done) return;
      const session: InProgressSession = {
        mode: quizMode,
        isMistakesOnly: isMistakes,
        questions,
        idx: overrideIdx ?? idx,
        correctCount,
        wrongCount,
        answers: answersRef.current,
        startedAt: startedAtRef.current,
        savedAt: Date.now(),
      };
      await saveInProgress(session);
    },
    [questions, done, quizMode, isMistakes, idx, correctCount, wrongCount],
  );

  const submit = async (i: number) => {
    if (revealed || !current) return;
    setSelected(i);
    setRevealed(true);
    const correct = i === current.correctIndex;
    if (correct) {
      setCorrectCount((c) => c + 1);
      if (settings.soundEnabled && Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } else {
      setWrongCount((c) => c + 1);
      if (settings.soundEnabled && Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
    }
    const answer: Answer = {
      questionId: current.id,
      ayahId: current.ayahId,
      mode: current.mode,
      selectedIndex: i,
      correct,
      prompt: current.prompt,
      options: current.options,
      correctIndex: current.correctIndex,
      timestamp: Date.now(),
    };
    answersRef.current.push(answer);
    await addAnswerToStats(correct);
    if (!correct) await addMistake(answer);
    else if (isMistakes) await removeMistake(answer);
  };

  const next = async () => {
    if (idx + 1 >= questions.length) {
      // Finish — persist session result, push recent keys, clear in-progress
      const session: SessionResult = {
        id: Math.random().toString(36).slice(2, 10),
        mode: isMistakes ? "continue" : quizMode,
        startedAt: startedAtRef.current,
        finishedAt: Date.now(),
        correct: answersRef.current.filter((a) => a.correct).length,
        wrong: answersRef.current.filter((a) => !a.correct).length,
        total: questions.length,
        answers: answersRef.current,
      };
      await saveSession(session);
      await pushRecentKeys(questions.map((q) => questionKey(q)));
      await clearInProgress();
      setDone(true);
      return;
    }
    const newIdx = idx + 1;
    setIdx(newIdx);
    setSelected(null);
    setRevealed(false);
    // Scroll the new question into view from the top of the ScrollView so
    // the user doesn't have to manually scroll back up after each answer.
    // `animated: true` gives a smooth glide instead of a jarring jump.
    requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    });
    // Persist updated progress
    await persistInProgress(newIdx);
  };

  const optionsAreArabic = useMemo(() => {
    if (!current || current.options.length === 0) return false;
    // Detect by content: if the first option contains Arabic codepoints,
    // treat all options as Arabic (RTL + Quran font). Otherwise it's Turkish.
    return /[\u0600-\u06FF]/.test(current.options[0]);
  }, [current]);

  if (!ready && !done) {
    return (
      <SafeAreaView
        edges={["top", "right", "bottom", "left"]}
        style={[styles.safe, { backgroundColor: colors.background }]}
      >
        <View style={styles.empty}>
          <Text style={{ color: colors.textPrimary, fontSize: 16 }}>Yükleniyor…</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (done) {
    const total = questions.length;
    const acc = total > 0 ? Math.round((correctCount / total) * 100) : 0;
    const passed = acc >= 70;
    return (
      <SafeAreaView
        edges={["top", "right", "bottom", "left"]}
        style={[styles.safe, { backgroundColor: colors.background }]}
        testID="quiz-result-screen"
      >
        <ScrollView
          contentContainerStyle={[styles.scroll, RESPONSIVE_SCREEN_CONTENT, { paddingBottom: 28 + insets.bottom }]}
        >
          <ScreenHeader title={t("quiz.resultTitle")} onBack={() => router.back()} />
          <Card style={{ marginTop: 16, alignItems: "center", paddingVertical: 26 }}>
            <View
              style={[
                styles.resultIcon,
                { backgroundColor: passed ? colors.success + "1F" : colors.error + "1F" },
              ]}
            >
              <Ionicons
                name={passed ? "trophy" : "refresh-circle"}
                size={36}
                color={passed ? colors.success : colors.error}
              />
            </View>
            <Text style={[styles.resultEyebrow, { color: colors.secondary }]}>
              {passed ? t("quiz.resultCongrats") : t("quiz.resultKeepGoing")}
            </Text>
            <Text style={[styles.resultTitle, { color: colors.textPrimary }]}>
              {t("quiz.resultAccuracy", { acc })}
            </Text>
            <Text style={[styles.resultSub, { color: colors.textSecondary }]}>
              {t("quiz.resultSummary", { correct: correctCount, wrong: wrongCount, total })}
            </Text>
            <View style={{ width: "100%", marginTop: 20 }}>
              <ProgressBar value={acc / 100} goldFill={passed} />
            </View>
          </Card>

          <View style={{ height: 14 }} />
          <Button
            testID="result-retry-btn"
            title={t("quiz.retry")}
            fullWidth
            icon={<Ionicons name="refresh" size={18} color={colors.textOnPrimary} />}
            loading={pendingKey === "retry"}
            disabled={isNavigating}
            onPress={() => runNavigation("retry", () => router.replace({
              pathname: "/quiz/[mode]",
              params: { mode: isMistakes ? "mistakes-only" : quizMode },
            }))}
          />
          <View style={{ height: 10 }} />
          <Button
            testID="result-home-btn"
            title={t("quiz.home")}
            variant="secondary"
            fullWidth
            loading={pendingKey === "home"}
            disabled={isNavigating}
            onPress={() => runNavigation("home", () => router.replace("/(tabs)"))}
          />
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (!current) {
    return (
      <SafeAreaView
        edges={["top", "right", "bottom", "left"]}
        style={[styles.safe, { backgroundColor: colors.background }]}
      >
        <View style={styles.empty}>
          <Text style={{ color: colors.textPrimary, fontSize: 16, marginBottom: 12, textAlign: "center", paddingHorizontal: 32, lineHeight: 22 }}>
            {t("quiz.emptyPool")}
          </Text>
          <Button
            testID="empty-back-btn"
            title={t("quiz.emptyPoolBackBtn")}
            variant="secondary"
            onPress={() => router.back()}
          />
        </View>
      </SafeAreaView>
    );
  }

  const progress = (idx + 1) / questions.length;

  return (
    <SafeAreaView
      edges={["top", "right", "bottom", "left"]}
      style={[styles.safe, { backgroundColor: colors.background }]}
      testID="quiz-screen"
    >
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={[styles.scroll, RESPONSIVE_SCREEN_CONTENT, { paddingBottom: 28 + insets.bottom }]}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader
          title={meta.title}
          subtitle={t("quiz.questionOf", { current: idx + 1, total: questions.length })}
          onBack={() => router.back()}
          right={
            <View
              style={[
                styles.scoreBadge,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Ionicons name="checkmark-circle" size={14} color={colors.success} />
              <Text style={[styles.scoreText, { color: colors.textPrimary }]}>{correctCount}</Text>
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              <Ionicons name="close-circle" size={14} color={colors.error} />
              <Text style={[styles.scoreText, { color: colors.textPrimary }]}>{wrongCount}</Text>
            </View>
          }
        />

        <View style={{ marginVertical: 12 }}>
          <ProgressBar value={progress} />
        </View>

        <Text style={[styles.prompt, { color: colors.textPrimary }]}>{current.prompt}</Text>

        {/* Primary ayah card (or page badge for page_start/page_end which have no source ayah) */}
        {current.arabicPrompt ? (
          <View key={`prompt-${current.id}`} style={{ marginVertical: 14 }}>
            <AyahCard
              arabic={current.arabicPrompt}
              caption={current.promptCaption}
              fontScale={settings.fontScale}
              testID="ayah-prompt-card"
            />
          </View>
        ) : current.promptCaption ? (
          <View
            key={`badge-${current.id}`}
            style={[
              styles.pageBadge,
              { backgroundColor: colors.surfaceSecondary, borderColor: colors.border },
            ]}
            testID="page-badge"
          >
            <Ionicons name="book-outline" size={18} color={colors.secondary} />
            <Text style={[styles.pageBadgeText, { color: colors.textPrimary }]}>
              {current.promptCaption}
            </Text>
          </View>
        ) : null}

        <View style={{ gap: 10, marginTop: 6 }}>
          {current.options.map((opt, i) => (
            <OptionButton
              key={`${current.id}-${i}`}
              testID={`option-${i}`}
              label={opt}
              index={i}
              arabic={optionsAreArabic}
              fontScale={settings.fontScale}
              selected={selected === i}
              correct={revealed && i === current.correctIndex}
              wrong={revealed && selected === i && i !== current.correctIndex}
              disabled={revealed}
              onPress={() => submit(i)}
            />
          ))}
        </View>

        {revealed ? (
          <View
            style={[
              styles.feedback,
              {
                backgroundColor:
                  selected === current.correctIndex ? colors.success + "1A" : colors.error + "1A",
                borderColor:
                  selected === current.correctIndex ? colors.success : colors.error,
              },
            ]}
          >
            <Ionicons
              name={selected === current.correctIndex ? "checkmark-circle" : "close-circle"}
              size={22}
              color={selected === current.correctIndex ? colors.success : colors.error}
            />
            <View style={{ flex: 1 }}>
              <Text
                style={[
                  styles.feedbackTitle,
                  { color: selected === current.correctIndex ? colors.success : colors.error },
                ]}
              >
                {selected === current.correctIndex ? t("quiz.correct") : t("quiz.wrong")}
              </Text>
              <AnswerInsight
                ayahId={current.ayahId}
                memorizationRangeLabel={rangeBadgeLabel(
                  settings.memorizationRange,
                  settings.revisionCycle,
                )}
                colors={colors}
              />
            </View>
          </View>
        ) : null}

        <View style={{ height: 16 }} />
        <Button
          testID="next-question-btn"
          title={idx + 1 >= questions.length ? t("quiz.finishSeeResults") : t("quiz.nextQuestion")}
          fullWidth
          disabled={!revealed}
          icon={
            <Ionicons
              name={idx + 1 >= questions.length ? "flag" : "arrow-forward"}
              size={18}
              color={colors.textOnPrimary}
            />
          }
          onPress={next}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 20 },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  prompt: {
    fontSize: 17,
    fontWeight: "600",
    lineHeight: 24,
    marginTop: 4,
  },
  scoreBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  scoreText: { fontSize: 12, fontWeight: "700" },
  divider: { width: 1, height: 14, marginHorizontal: 4 },
  feedback: {
    marginTop: 14,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  feedbackTitle: { fontSize: 14, fontWeight: "700" },
  feedbackText: { fontSize: 12, marginTop: 2, lineHeight: 17 },
  pageBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 14,
    marginBottom: 6,
  },
  pageBadgeText: {
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 1.2,
  },
  resultIcon: {
    width: 80,
    height: 80,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  resultEyebrow: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  resultTitle: {
    fontSize: 38,
    fontWeight: "800",
    marginTop: 8,
    letterSpacing: -1,
  },
  resultSub: {
    fontSize: 13,
    marginTop: 6,
  },
});
