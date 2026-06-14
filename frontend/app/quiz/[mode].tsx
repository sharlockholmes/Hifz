import Ionicons from "@expo/vector-icons/Ionicons";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AyahCard } from "@/src/components/AyahCard";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { ScreenHeader } from "@/src/components/Common";
import { OptionButton } from "@/src/components/OptionButton";
import { ProgressBar } from "@/src/components/ProgressBar";
import { useTheme } from "@/src/context/ThemeContext";
import { QUIZ_MODES, getModeMeta } from "@/src/data/quiz-modes";
import { Answer, Question, QuizMode, SessionResult } from "@/src/types";
import {
  addAnswerToStats,
  addMistake,
  loadMistakes,
  removeMistake,
  saveSession,
} from "@/src/utils/progress";
import { generateQuestion, generateQuiz } from "@/src/utils/quiz-generator";

const QUESTIONS_PER_SESSION = 10;

function buildMistakeQuestion(m: Answer): Question {
  return {
    id: m.questionId,
    mode: m.mode,
    ayahId: m.ayahId,
    prompt: m.prompt,
    options: m.options,
    correctIndex: m.correctIndex,
    difficulty: "medium",
  };
}

export default function QuizScreen() {
  const { mode } = useLocalSearchParams<{ mode: string }>();
  const router = useRouter();
  const { colors, settings, mode: themeMode } = useTheme();

  const isMistakes = mode === "mistakes-only";
  const quizMode = (isMistakes ? "continue" : (mode as QuizMode)) || "continue";
  const meta = isMistakes
    ? { title: "Yanlışlarımla Çalış", shortTitle: "Yanlışlar" }
    : getModeMeta(quizMode);

  const [questions, setQuestions] = useState<Question[]>([]);
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [done, setDone] = useState(false);
  const startedAtRef = useRef<number>(Date.now());
  const answersRef = useRef<Answer[]>([]);

  // Initial load
  useEffect(() => {
    (async () => {
      if (isMistakes) {
        const m = await loadMistakes();
        const qs = m.slice(0, QUESTIONS_PER_SESSION).map(buildMistakeQuestion);
        setQuestions(qs);
      } else {
        setQuestions(generateQuiz(quizMode, QUESTIONS_PER_SESSION, settings.difficulty));
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const current = questions[idx];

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
      // Finish
      const session: SessionResult = {
        id: Math.random().toString(36).slice(2, 10),
        mode: isMistakes ? "continue" : quizMode,
        startedAt: startedAtRef.current,
        finishedAt: Date.now(),
        correct: correctCount + (current && selected === current.correctIndex ? 0 : 0),
        wrong: wrongCount,
        total: questions.length,
        answers: answersRef.current,
      };
      session.correct = answersRef.current.filter((a) => a.correct).length;
      session.wrong = answersRef.current.filter((a) => !a.correct).length;
      await saveSession(session);
      setDone(true);
      return;
    }
    setIdx((i) => i + 1);
    setSelected(null);
    setRevealed(false);
  };

  const optionsAreArabic = useMemo(() => {
    if (!current) return false;
    return ["continue", "previous", "next"].includes(current.mode);
  }, [current]);

  if (!current && !done) {
    return (
      <SafeAreaView
        edges={["top", "bottom"]}
        style={[styles.safe, { backgroundColor: colors.background }]}
      >
        <View style={styles.empty}>
          <Text style={{ color: colors.textPrimary, fontSize: 16, marginBottom: 12 }}>
            Yükleniyor...
          </Text>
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
        edges={["top", "bottom"]}
        style={[styles.safe, { backgroundColor: colors.background }]}
        testID="quiz-result-screen"
      >
        <ScrollView contentContainerStyle={{ padding: 20 }}>
          <ScreenHeader title="Sonuç" onBack={() => router.back()} />

          <Card style={{ marginTop: 16, alignItems: "center", paddingVertical: 26 }}>
            <View
              style={[
                styles.resultIcon,
                {
                  backgroundColor: passed ? colors.success + "1F" : colors.error + "1F",
                },
              ]}
            >
              <Ionicons
                name={passed ? "trophy" : "refresh-circle"}
                size={36}
                color={passed ? colors.success : colors.error}
              />
            </View>
            <Text style={[styles.resultEyebrow, { color: colors.secondary }]}>
              {passed ? "TEBRİKLER" : "DEVAM ET"}
            </Text>
            <Text style={[styles.resultTitle, { color: colors.textPrimary }]}>
              %{acc} isabet
            </Text>
            <Text style={[styles.resultSub, { color: colors.textSecondary }]}>
              {correctCount} doğru / {wrongCount} yanlış · {total} soru
            </Text>

            <View style={{ width: "100%", marginTop: 20 }}>
              <ProgressBar value={acc / 100} goldFill={passed} />
            </View>
          </Card>

          <View style={{ height: 14 }} />
          <Button
            testID="result-retry-btn"
            title="Tekrar Çöz"
            fullWidth
            icon={<Ionicons name="refresh" size={18} color={colors.textOnPrimary} />}
            onPress={() => {
              // Restart same mode
              setIdx(0);
              setSelected(null);
              setRevealed(false);
              setCorrectCount(0);
              setWrongCount(0);
              answersRef.current = [];
              startedAtRef.current = Date.now();
              setDone(false);
              if (isMistakes) {
                (async () => {
                  const m = await loadMistakes();
                  setQuestions(m.slice(0, QUESTIONS_PER_SESSION).map(buildMistakeQuestion));
                })();
              } else {
                setQuestions(generateQuiz(quizMode, QUESTIONS_PER_SESSION, settings.difficulty));
              }
            }}
          />
          <View style={{ height: 10 }} />
          <Button
            testID="result-home-btn"
            title="Ana Sayfaya Dön"
            variant="secondary"
            fullWidth
            onPress={() => router.replace("/(tabs)")}
          />
        </ScrollView>
      </SafeAreaView>
    );
  }

  const progress = (idx + 1) / questions.length;

  return (
    <SafeAreaView
      edges={["top", "bottom"]}
      style={[styles.safe, { backgroundColor: colors.background }]}
      testID="quiz-screen"
    >
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <ScreenHeader
          title={meta.title}
          subtitle={`Soru ${idx + 1} / ${questions.length}`}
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

        {current.arabicPrompt ? (
          <View style={{ marginVertical: 14 }}>
            <AyahCard
              arabic={current.arabicPrompt}
              caption={
                current.mode === "continue"
                  ? "DEVAM ETTİRİLECEK BÖLÜM"
                  : current.mode === "previous"
                    ? "VERİLEN AYET"
                    : current.mode === "next"
                      ? "VERİLEN AYET"
                      : "AYET METNİ"
              }
              fontScale={settings.fontScale}
              testID="ayah-prompt-card"
            />
          </View>
        ) : null}

        {/* Options */}
        <View style={{ gap: 10, marginTop: 6 }}>
          {current.options.map((opt, i) => (
            <OptionButton
              key={`${current.id}-${i}`}
              testID={`option-${i}`}
              label={opt}
              index={i}
              arabic={optionsAreArabic}
              selected={selected === i}
              correct={revealed && i === current.correctIndex}
              wrong={revealed && selected === i && i !== current.correctIndex}
              disabled={revealed}
              onPress={() => submit(i)}
            />
          ))}
        </View>

        {/* Feedback / Next */}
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
                {selected === current.correctIndex ? "Doğru!" : "Yanlış"}
              </Text>
              {current.explanation ? (
                <Text style={[styles.feedbackText, { color: colors.textSecondary }]}>
                  {current.explanation}
                </Text>
              ) : null}
            </View>
          </View>
        ) : null}

        <View style={{ height: 16 }} />
        <Button
          testID="next-question-btn"
          title={idx + 1 >= questions.length ? "Bitir ve Sonucu Gör" : "Sonraki Soru"}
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
