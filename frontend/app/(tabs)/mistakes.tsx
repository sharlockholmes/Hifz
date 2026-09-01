import Ionicons from "@expo/vector-icons/Ionicons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { useTheme } from "@/src/context/ThemeContext";
import { useNavigationLock } from "@/src/hooks/use-navigation-lock";
import { QUIZ_MODES } from "@/src/data/quiz-modes";
import { t } from "@/src/i18n";
import { Answer } from "@/src/types";
import { TAB_SCREEN_CONTENT_BOTTOM_PADDING } from "@/src/theme/layout";
import { loadMistakes, removeMistake } from "@/src/utils/progress";

export default function MistakesScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { isNavigating, pendingKey, runNavigation } = useNavigationLock();
  const [items, setItems] = useState<Answer[]>([]);

  const refresh = useCallback(async () => {
    setItems(await loadMistakes());
  }, []);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  return (
    <SafeAreaView
      edges={["top"]}
      style={[styles.safe, { backgroundColor: colors.background }]}
      testID="mistakes-screen"
    >
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={[styles.eyebrow, { color: colors.secondary }]}>{t("mistakes.eyebrow")}</Text>
        <Text style={[styles.title, { color: colors.textPrimary }]}>{t("mistakes.title")}</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          {t("mistakes.subtitle")}
        </Text>

        <Button
          testID="practice-mistakes-btn"
          title={t("mistakes.practiceBtn")}
          variant="primary"
          fullWidth
          icon={<Ionicons name="refresh" size={18} color={colors.textOnPrimary} />}
          onPress={() => runNavigation("practice-mistakes", () => router.push("/quiz/mistakes-only"))}
          style={{ marginBottom: 20 }}
          disabled={items.length === 0 || isNavigating}
          loading={pendingKey === "practice-mistakes"}
        />

        {items.length === 0 ? (
          <Card>
            <View style={styles.emptyWrap}>
              <View
                style={[
                  styles.emptyIcon,
                  { backgroundColor: colors.surfaceSecondary, borderColor: colors.border },
                ]}
              >
                <Ionicons name="checkmark-done" size={28} color={colors.primary} />
              </View>
              <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
                {t("mistakes.empty")}
              </Text>
            </View>
          </Card>
        ) : (
          items.map((m, idx) => {
            const meta = QUIZ_MODES.find((q) => q.key === m.mode);
            return (
              <Card key={`${m.questionId}-${idx}`} style={{ marginBottom: 12 }}>
                <View style={styles.itemHead}>
                  <View
                    style={[
                      styles.tag,
                      { backgroundColor: colors.surfaceSecondary, borderColor: colors.border },
                    ]}
                  >
                    <Ionicons name={(meta?.icon as never) || "alert"} size={12} color={colors.secondary} />
                    <Text style={[styles.tagText, { color: colors.textSecondary }]}>
                      {meta?.shortTitle || m.mode}
                    </Text>
                  </View>
                  <TouchableOpacity
                    testID={`remove-mistake-${idx}`}
                    onPress={async () => {
                      await removeMistake(m);
                      refresh();
                    }}
                    hitSlop={10}
                  >
                    <Ionicons name="close-circle" size={20} color={colors.textSecondary} />
                  </TouchableOpacity>
                </View>
                <Text style={[styles.q, { color: colors.textPrimary }]}>{m.prompt}</Text>
                <View
                  style={[
                    styles.answerLine,
                    { backgroundColor: colors.error + "1A", borderColor: colors.error },
                  ]}
                >
                  <Text style={[styles.answerLabel, { color: colors.error }]}>
                    {t("quiz.wrong").toUpperCase()}
                  </Text>
                  <Text style={[styles.answerText, { color: colors.textPrimary }]} numberOfLines={2}>
                    {m.options[m.selectedIndex]}
                  </Text>
                </View>
                <View
                  style={[
                    styles.answerLine,
                    { backgroundColor: colors.success + "1A", borderColor: colors.success },
                  ]}
                >
                  <Text style={[styles.answerLabel, { color: colors.success }]}>
                    {t("quiz.correct").toUpperCase()}
                  </Text>
                  <Text style={[styles.answerText, { color: colors.textPrimary }]} numberOfLines={3}>
                    {m.options[m.correctIndex]}
                  </Text>
                </View>
              </Card>
            );
          })
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 20, paddingBottom: TAB_SCREEN_CONTENT_BOTTOM_PADDING },
  eyebrow: { fontSize: 11, fontWeight: "700", letterSpacing: 1.5, textTransform: "uppercase" },
  title: { fontSize: 26, fontWeight: "700", marginTop: 4, letterSpacing: -0.5 },
  subtitle: { fontSize: 13, marginTop: 2, marginBottom: 18 },
  emptyWrap: { alignItems: "center", paddingVertical: 24 },
  emptyIcon: {
    width: 56, height: 56, borderRadius: 16,
    alignItems: "center", justifyContent: "center", borderWidth: 1, marginBottom: 14,
  },
  emptyTitle: { fontSize: 15, fontWeight: "600", textAlign: "center", lineHeight: 22 },
  itemHead: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 10,
  },
  tag: {
    flexDirection: "row", alignItems: "center", gap: 4,
    paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999, borderWidth: 1,
  },
  tagText: { fontSize: 10, fontWeight: "700", letterSpacing: 0.5 },
  q: { fontSize: 14, fontWeight: "600", marginBottom: 12, lineHeight: 20 },
  answerLine: { padding: 10, borderRadius: 10, borderLeftWidth: 3, marginTop: 6 },
  answerLabel: { fontSize: 10, fontWeight: "800", letterSpacing: 1, marginBottom: 4 },
  answerText: { fontSize: 13, fontWeight: "500" },
});
