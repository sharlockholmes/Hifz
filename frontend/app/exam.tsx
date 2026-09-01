import Ionicons from "@expo/vector-icons/Ionicons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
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
import { useMemorizationScope } from "@/src/hooks/use-memorization-scope";
import { t } from "@/src/i18n";
import { useNavigationLock } from "@/src/hooks/use-navigation-lock";
import { Answer, Question, SessionResult } from "@/src/types";
import {
  addAnswerToStats,
  addMistake,
  loadRecentKeys,
  pushRecentKeys,
  saveSession,
} from "@/src/utils/progress";
import { generateExam, questionKey } from "@/src/utils/quiz-generator";

const EXAM_QUESTIONS = 15;
const EXAM_DURATION_SECONDS = 10 * 60; // 10 minutes

function formatTime(s: number): string {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

export default function ExamScreen() {
  const router = useRouter();
  const { isNavigating, pendingKey, runNavigation } = useNavigationLock();
  const { colors, settings } = useTheme();
  const insets = useSafeAreaInsets();
  const scope = useMemorizationScope();

  const [questions, setQuestions] = useState<Question[]>([]);
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [seconds, setSeconds] = useState(EXAM_DURATION_SECONDS);
  const [started, setStarted] = useState(false);
  const [done, setDone] = useState(false);
  const startedAtRef = useRef<number>(Date.now());
  const answersRef = useRef<Answer[]>([]);

  useEffect(() => {
    if (!started || done) return;
    const id = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          clearInterval(id);
          finish(true);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, done]);

  const start = async () => {
    const avoid = await loadRecentKeys();
    setQuestions(
      generateExam(EXAM_QUESTIONS, avoid, scope, {
        strict: settings.strictDistractors,
      }),
    );
    setStarted(true);
    startedAtRef.current = Date.now();
  };

  const finish = async (timeUp = false) => {
    if (done) return;
    const session: SessionResult = {
      id: Math.random().toString(36).slice(2, 10),
      mode: "exam",
      startedAt: startedAtRef.current,
      finishedAt: Date.now(),
      correct: answersRef.current.filter((a) => a.correct).length,
      wrong: answersRef.current.filter((a) => !a.correct).length,
      total: questions.length || EXAM_QUESTIONS,
      answers: answersRef.current,
    };
    await saveSession(session);
    if (questions.length > 0) {
      await pushRecentKeys(questions.map((q) => questionKey(q)));
    }
    setDone(true);
    if (timeUp && settings.soundEnabled && Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }
  };

  const current = questions[idx];
  const optionsAreArabic = useMemo(() => {
    if (!current || current.options.length === 0) return false;
    return /[\u0600-\u06FF]/.test(current.options[0]);
  }, [current]);

  const submit = async (i: number) => {
    if (revealed || !current) return;
    setSelected(i);
    setRevealed(true);
    const correct = i === current.correctIndex;
    if (correct) setCorrectCount((c) => c + 1);
    else setWrongCount((c) => c + 1);
    if (settings.soundEnabled && Platform.OS !== "web") {
      Haptics.notificationAsync(
        correct ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error,
      );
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
  };

  const next = () => {
    if (idx + 1 >= questions.length) {
      finish(false);
      return;
    }
    setIdx((i) => i + 1);
    setSelected(null);
    setRevealed(false);
  };

  // Intro screen
  if (!started && !done) {
    return (
      <SafeAreaView
        edges={["top", "right", "bottom", "left"]}
        style={[styles.safe, { backgroundColor: colors.background }]}
        testID="exam-intro-screen"
      >
        <ScrollView contentContainerStyle={[styles.scroll, RESPONSIVE_SCREEN_CONTENT, { paddingBottom: 28 + insets.bottom }]}>
          <ScreenHeader title={t("exam.title")} onBack={() => router.back()} />

          <Card style={{ marginTop: 14 }} highlighted>
            <View style={[styles.examIcon, { backgroundColor: colors.primary + "1F" }]}>
              <Ionicons name="ribbon" size={28} color={colors.primary} />
            </View>
            <Text style={[styles.examTitle, { color: colors.textPrimary }]}>
              {t("exam.introTitle")}
            </Text>
            <Text style={[styles.examDesc, { color: colors.textSecondary }]}>
              {t("exam.introDesc", { count: EXAM_QUESTIONS, minutes: 10 })}
            </Text>

            <View style={styles.examInfo}>
              <View style={styles.examInfoItem}>
                <Ionicons name="help-circle" size={18} color={colors.secondary} />
                <Text style={[styles.examInfoText, { color: colors.textPrimary }]}>
                  {t("exam.questionsLabel", { count: EXAM_QUESTIONS })}
                </Text>
              </View>
              <View style={styles.examInfoItem}>
                <Ionicons name="time" size={18} color={colors.secondary} />
                <Text style={[styles.examInfoText, { color: colors.textPrimary }]}>
                  {t("exam.timeLabel", { minutes: 10 })}
                </Text>
              </View>
              <View style={styles.examInfoItem}>
                <Ionicons name="medal" size={18} color={colors.secondary} />
                <Text style={[styles.examInfoText, { color: colors.textPrimary }]}>
                  {t("exam.passLabel", { pct: 70 })}
                </Text>
              </View>
            </View>
          </Card>

          <View style={{ height: 14 }} />
          <Button
            testID="exam-start-btn"
            title={t("exam.startBtn")}
            fullWidth
            icon={<Ionicons name="play" size={18} color={colors.textOnPrimary} />}
            onPress={start}
          />
        </ScrollView>
      </SafeAreaView>
    );
  }

  // Result screen
  if (done) {
    const total = questions.length || EXAM_QUESTIONS;
    const acc = total > 0 ? Math.round((correctCount / total) * 100) : 0;
    const passed = acc >= 70;
    const totalAnswered = correctCount + wrongCount;
    const unanswered = total - totalAnswered;

    return (
      <SafeAreaView
        edges={["top", "right", "bottom", "left"]}
        style={[styles.safe, { backgroundColor: colors.background }]}
        testID="exam-result-screen"
      >
        <ScrollView contentContainerStyle={[styles.scroll, RESPONSIVE_SCREEN_CONTENT, { paddingBottom: 28 + insets.bottom }]}>
          <ScreenHeader title={t("exam.resultTitle")} onBack={() => router.back()} />

          <Card style={{ marginTop: 16, alignItems: "center", paddingVertical: 26 }} highlighted={passed}>
            <View
              style={[
                styles.resultIcon,
                {
                  backgroundColor: passed ? colors.secondary + "1F" : colors.error + "1F",
                },
              ]}
            >
              <Ionicons
                name={passed ? "trophy" : "refresh-circle"}
                size={36}
                color={passed ? colors.secondary : colors.error}
              />
            </View>
            <Text style={[styles.resultEyebrow, { color: colors.secondary }]}>
              {passed ? t("exam.passed") : t("exam.failed")}
            </Text>
            <Text style={[styles.resultTitle, { color: colors.textPrimary }]}>
              %{acc}
            </Text>
            <Text style={[styles.resultSub, { color: colors.textSecondary }]}>
              {t("exam.resultSub", { correct: correctCount, wrong: wrongCount, unanswered })}
            </Text>
            <View style={{ width: "100%", marginTop: 18 }}>
              <ProgressBar value={acc / 100} goldFill={passed} />
            </View>

            <View style={styles.passLine}>
              <Ionicons
                name={passed ? "shield-checkmark" : "alert"}
                size={14}
                color={passed ? colors.success : colors.error}
              />
              <Text
                style={[
                  styles.passText,
                  { color: passed ? colors.success : colors.error },
                ]}
              >
                {passed ? t("exam.passLineOk") : t("exam.passLineFail")}
              </Text>
            </View>
          </Card>

          <View style={{ height: 14 }} />
          <Button
            testID="exam-retry-btn"
            title={t("exam.retryBtn")}
            fullWidth
            icon={<Ionicons name="refresh" size={18} color={colors.textOnPrimary} />}
            loading={pendingKey === "retry"}
            disabled={isNavigating}
            onPress={() => runNavigation("retry", () => router.replace("/exam"))}
          />
          <View style={{ height: 10 }} />
          <Button
            testID="exam-home-btn"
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

  // Live exam
  if (!current) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <View style={styles.empty}>
          <Text style={{ color: colors.textPrimary }}>Hazırlanıyor...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const progress = (idx + 1) / questions.length;
  const timeLow = seconds < 60;

  return (
    <SafeAreaView
      edges={["top", "right", "bottom", "left"]}
      style={[styles.safe, { backgroundColor: colors.background }]}
      testID="exam-live-screen"
    >
      <ScrollView contentContainerStyle={[styles.scroll, RESPONSIVE_SCREEN_CONTENT, { paddingBottom: 28 + insets.bottom }]} showsVerticalScrollIndicator={false}>
        <ScreenHeader
          title={t("exam.liveTitle")}
          subtitle={t("quiz.questionOf", { current: idx + 1, total: questions.length })}
          onBack={() => router.back()}
          right={
            <View
              style={[
                styles.timeBadge,
                {
                  backgroundColor: timeLow ? colors.error + "1F" : colors.surface,
                  borderColor: timeLow ? colors.error : colors.border,
                },
              ]}
            >
              <Ionicons
                name="time"
                size={14}
                color={timeLow ? colors.error : colors.textPrimary}
              />
              <Text
                testID="exam-timer"
                style={[
                  styles.timeText,
                  { color: timeLow ? colors.error : colors.textPrimary },
                ]}
              >
                {formatTime(seconds)}
              </Text>
            </View>
          }
        />

        <View style={{ marginVertical: 12 }}>
          <ProgressBar value={progress} goldFill />
        </View>

        <Text style={[styles.prompt, { color: colors.textPrimary }]}>{current.prompt}</Text>

        {current.arabicPrompt ? (
          <View style={{ marginVertical: 14 }}>
            <AyahCard arabic={current.arabicPrompt} fontScale={settings.fontScale} />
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

        <View style={{ height: 16 }} />
        <Button
          testID="next-question-btn"
          title={idx + 1 >= questions.length ? t("exam.finishBtn") : t("quiz.nextQuestion")}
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
        <View style={{ height: 24 }} />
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
  },
  examIcon: {
    width: 60,
    height: 60,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  examTitle: {
    fontSize: 20,
    fontWeight: "700",
    letterSpacing: -0.3,
  },
  examDesc: {
    fontSize: 13,
    marginTop: 6,
    lineHeight: 19,
  },
  examInfo: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 14,
  },
  examInfoItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  examInfoText: {
    fontSize: 13,
    fontWeight: "600",
  },
  prompt: {
    fontSize: 17,
    fontWeight: "600",
    lineHeight: 24,
    marginTop: 4,
  },
  timeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  timeText: {
    fontSize: 13,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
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
    fontSize: 48,
    fontWeight: "800",
    marginTop: 6,
    letterSpacing: -1.5,
  },
  resultSub: {
    fontSize: 13,
    marginTop: 6,
  },
  passLine: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 14,
  },
  passText: {
    fontSize: 12,
    fontWeight: "700",
  },
});
