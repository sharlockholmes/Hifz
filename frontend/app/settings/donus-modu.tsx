/**
 * Dönüş Modu screen — the ONE and ONLY configuration screen for the
 * Turkish "revision cycle" workflow.
 *
 * Route: `/settings/donus-modu`
 *
 * Contents (per user spec, keep it minimal):
 *   • 20 Dönüş cycles × 30 Cüz grid
 *   • Cycle prev/next stepper
 *   • Reset all progress
 *   • Bottom "Uygula" button that activates Dönüş Modu as the active
 *     memorization range and returns to the previous screen.
 *
 * Interaction contract:
 *   • Grid taps toggle completion for the (cycle, juz) cell in a *draft*
 *     RevisionCycleState kept locally. Nothing is saved until Uygula.
 *   • Cycle stepper edits the draft's `activeCycle`.
 *   • Grid tap also sets that juz as the draft `activeJuz`.
 *   • Pressing Uygula persists `{ memorizationRange.kind = "donus_modu",
 *     revisionCycle = draft }` and pops back.
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/src/components/Button";
import { ScreenHeader } from "@/src/components/Common";
import { RevisionGrid } from "@/src/components/settings/RevisionGrid";
import { useTheme } from "@/src/context/ThemeContext";
import { TOTAL_JUZS } from "@/src/data/ayahs";
import { t } from "@/src/i18n";
import { RevisionCycleState, TOTAL_REVISION_CYCLES } from "@/src/types";
import {
  completionsInCycle,
  resetRevisionCycle,
  setActive,
  toggleCompletion,
  totalCompletions,
} from "@/src/utils/memorization-range";
import { clearInProgress, loadInProgress } from "@/src/utils/progress";

export default function DonusModuScreen() {
  const { colors, settings, updateSettings } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // Local draft — everything stays here until Uygula is pressed.
  const [draft, setDraft] = useState<RevisionCycleState>(settings.revisionCycle);
  const [resetOpen, setResetOpen] = useState(false);
  const [inProgressWarn, setInProgressWarn] = useState(false);

  const inCycle = completionsInCycle(draft, draft.activeCycle);
  const total = totalCompletions(draft);

  const shiftCycle = (delta: number) => {
    const next = Math.max(1, Math.min(TOTAL_REVISION_CYCLES, draft.activeCycle + delta));
    setDraft((d) => setActive(d, next, d.activeJuz));
  };

  // Grid tap: toggle completion for (activeCycle, juz) AND make it active.
  const onToggleJuz = (juz: number) => {
    setDraft((d) => {
      const flipped = toggleCompletion(d, d.activeCycle, juz);
      return setActive(flipped, d.activeCycle, juz);
    });
  };

  const doReset = () => {
    setDraft(resetRevisionCycle());
    setResetOpen(false);
  };

  const apply = async () => {
    // If the user has a paused quiz session, warn them — starting a new
    // range will discard the resume payload.
    const existing = await loadInProgress();
    if (existing) {
      setInProgressWarn(true);
      return;
    }
    await commit();
  };

  // Commits the draft to persistent storage and pops the screen.
  const commit = async () => {
    await clearInProgress();
    await updateSettings({
      memorizationRange: { ...settings.memorizationRange, kind: "donus_modu" },
      revisionCycle: draft,
    });
    router.back();
  };

  // Only enable Uygula when something actually changed OR the current
  // range isn't already Dönüş Modu — otherwise the button is a no-op.
  const alreadyActive = settings.memorizationRange.kind === "donus_modu";
  const changed =
    !alreadyActive || JSON.stringify(draft) !== JSON.stringify(settings.revisionCycle);

  return (
    <SafeAreaView
      edges={["top", "bottom"]}
      style={[styles.safe, { backgroundColor: colors.background }]}
      testID="donus-modu-screen"
    >
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: 24 + insets.bottom }]}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader
          title={t("settings.memorizationRange.donusModuTitle")}
          onBack={() => router.back()}
        />

        <Text style={[styles.intro, { color: colors.textSecondary }]}>
          {t("settings.memorizationRange.donusModuSubtitle")}
        </Text>

        {/* Total */}
        <View
          style={[
            styles.totalCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Ionicons name="checkmark-done" size={20} color={colors.primary} />
          <Text
            testID="revision-total"
            style={[styles.totalText, { color: colors.textPrimary }]}
          >
            {t("settings.memorizationRange.totalCompletedGlobal", {
              done: total,
              max: TOTAL_REVISION_CYCLES * TOTAL_JUZS,
            })}
          </Text>
        </View>

        {/* Cycle stepper */}
        <View style={styles.cycleRow}>
          <TouchableOpacity
            testID="cycle-prev"
            onPress={() => shiftCycle(-1)}
            disabled={draft.activeCycle <= 1}
            style={[
              styles.cycleBtn,
              {
                borderColor: colors.border,
                backgroundColor: colors.surfaceSecondary,
                opacity: draft.activeCycle <= 1 ? 0.4 : 1,
              },
            ]}
          >
            <Ionicons name="chevron-back" size={18} color={colors.textPrimary} />
          </TouchableOpacity>
          <View
            style={[
              styles.cycleLabelWrap,
              { backgroundColor: colors.primary + "1F", borderColor: colors.primary },
            ]}
          >
            <Text style={[styles.cycleLabel, { color: colors.primary }]}>
              {t("settings.memorizationRange.cycleActive", {
                cycle: draft.activeCycle,
                total: TOTAL_REVISION_CYCLES,
              })}
            </Text>
            <Text style={[styles.cycleSubLabel, { color: colors.textSecondary }]}>
              {t("settings.memorizationRange.cycleProgress", { done: inCycle })}
            </Text>
          </View>
          <TouchableOpacity
            testID="cycle-next"
            onPress={() => shiftCycle(1)}
            disabled={draft.activeCycle >= TOTAL_REVISION_CYCLES}
            style={[
              styles.cycleBtn,
              {
                borderColor: colors.border,
                backgroundColor: colors.surfaceSecondary,
                opacity: draft.activeCycle >= TOTAL_REVISION_CYCLES ? 0.4 : 1,
              },
            ]}
          >
            <Ionicons name="chevron-forward" size={18} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>

        {/* Juz grid */}
        <RevisionGrid
          cycle={draft.activeCycle}
          activeJuz={draft.activeJuz}
          completions={draft.completions}
          onToggle={onToggleJuz}
        />

        <Text style={[styles.tapHint, { color: colors.textSecondary }]}>
          {t("settings.memorizationRange.donusModuTapHint")}
        </Text>

        {/* Reset link */}
        <TouchableOpacity
          testID="reset-cycle-btn"
          onPress={() => setResetOpen(true)}
          style={[styles.resetLink, { borderColor: colors.border }]}
        >
          <Ionicons name="refresh" size={13} color={colors.error} />
          <Text style={[styles.resetLinkText, { color: colors.error }]}>
            {t("settings.memorizationRange.resetCycleBtn")}
          </Text>
        </TouchableOpacity>

        <View style={{ height: 24 }} />

        <Button
          testID="donus-modu-apply-btn"
          title={t("settings.memorizationRange.applyBtn")}
          fullWidth
          disabled={!changed}
          icon={<Ionicons name="checkmark" size={18} color={colors.textOnPrimary} />}
          onPress={apply}
        />
      </ScrollView>

      {/* Reset confirmation */}
      <Modal
        transparent
        animationType="fade"
        visible={resetOpen}
        onRequestClose={() => setResetOpen(false)}
      >
        <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
          <View
            style={[
              styles.dialog,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={[styles.dialogIcon, { backgroundColor: colors.error + "1F" }]}>
              <Ionicons name="warning" size={26} color={colors.error} />
            </View>
            <Text style={[styles.dialogTitle, { color: colors.textPrimary }]}>
              {t("settings.memorizationRange.resetCycleConfirmTitle")}
            </Text>
            <Text style={[styles.dialogText, { color: colors.textSecondary }]}>
              {t("settings.memorizationRange.resetCycleConfirmText")}
            </Text>
            <View style={styles.dialogBtns}>
              <Button
                title={t("common.cancel")}
                variant="secondary"
                fullWidth
                onPress={() => setResetOpen(false)}
              />
              <View style={{ height: 8 }} />
              <Button title={t("common.reset")} fullWidth onPress={doReset} />
            </View>
          </View>
        </View>
      </Modal>

      {/* In-progress quiz warning */}
      <Modal
        transparent
        animationType="fade"
        visible={inProgressWarn}
        onRequestClose={() => setInProgressWarn(false)}
      >
        <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
          <View
            style={[
              styles.dialog,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={[styles.dialogIcon, { backgroundColor: colors.secondary + "1F" }]}>
              <Ionicons name="warning" size={26} color={colors.secondary} />
            </View>
            <Text style={[styles.dialogTitle, { color: colors.textPrimary }]}>
              {t("settings.memorizationRange.inProgressWarningTitle")}
            </Text>
            <Text style={[styles.dialogText, { color: colors.textSecondary }]}>
              {t("settings.memorizationRange.inProgressWarningText")}
            </Text>
            <View style={styles.dialogBtns}>
              <Button
                title={t("settings.memorizationRange.inProgressCancel")}
                variant="secondary"
                fullWidth
                onPress={() => setInProgressWarn(false)}
              />
              <View style={{ height: 8 }} />
              <Button
                title={t("settings.memorizationRange.inProgressContinue")}
                fullWidth
                onPress={async () => {
                  setInProgressWarn(false);
                  await commit();
                }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 20 },
  intro: { fontSize: 13, lineHeight: 19, marginBottom: 16, marginTop: -4 },
  totalCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 14,
  },
  totalText: { fontSize: 13, fontWeight: "700", flex: 1 },
  cycleRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 16 },
  cycleBtn: {
    width: 44,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  cycleLabelWrap: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    alignItems: "center",
  },
  cycleLabel: { fontSize: 13, fontWeight: "800", letterSpacing: 0.3 },
  cycleSubLabel: { fontSize: 11, fontWeight: "600", marginTop: 1 },
  tapHint: {
    fontSize: 11,
    lineHeight: 16,
    marginTop: 12,
    textAlign: "center",
    fontStyle: "italic",
  },
  resetLink: {
    marginTop: 14,
    alignSelf: "center",
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  resetLinkText: { fontSize: 12, fontWeight: "700" },
  overlay: { flex: 1, padding: 24, alignItems: "center", justifyContent: "center" },
  dialog: {
    width: "100%",
    maxWidth: 360,
    borderRadius: 20,
    borderWidth: 1,
    padding: 22,
    alignItems: "center",
  },
  dialogIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  dialogTitle: { fontSize: 18, fontWeight: "700", textAlign: "center" },
  dialogText: { fontSize: 13, lineHeight: 19, marginTop: 6, textAlign: "center" },
  dialogBtns: { marginTop: 16, width: "100%" },
});
