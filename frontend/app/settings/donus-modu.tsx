/**
 * Dönüş Modu — dedicated screen combining the İle Git level selector
 * with the 20-cycle × 30-juz revision grid.
 *
 * Route: `/settings/donus-modu`
 *
 * Design goals (per user feedback):
 *   • No intermediate "pick your level first" modal — everything lives on
 *     this single screen.
 *   • Tapping a juz tile *toggles* completion and sets it as the active
 *     study juz in one gesture. There is no separate "mark completed"
 *     switch cluttering the UI.
 *   • App never auto-advances. Selecting or completing a juz is 100 %
 *     manual — the app only organises what the student is already doing.
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/src/components/Button";
import { ScreenHeader } from "@/src/components/Common";
import { RevisionGrid } from "@/src/components/settings/RevisionGrid";
import { SettingSection } from "@/src/components/settings/SettingRow";
import { useTheme } from "@/src/context/ThemeContext";
import { TOTAL_JUZS } from "@/src/data/ayahs";
import { t } from "@/src/i18n";
import { MemorizationRangeKind, TOTAL_REVISION_CYCLES } from "@/src/types";
import {
  completionsInCycle,
  isIleGit,
  resetRevisionCycle,
  setActive,
  toggleCompletion,
  totalCompletions,
} from "@/src/utils/memorization-range";

type IleGitKind = Extract<
  MemorizationRangeKind,
  "ile_git_1" | "ile_git_2" | "ile_git_3" | "ile_git_5" | "ile_git_10"
>;

const OPTIONS: { kind: IleGitKind; titleKey: string; descKey: string }[] = [
  { kind: "ile_git_1", titleKey: "settings.memorizationRange.kindIleGit1", descKey: "settings.memorizationRange.kindIleGit1Desc" },
  { kind: "ile_git_2", titleKey: "settings.memorizationRange.kindIleGit2", descKey: "settings.memorizationRange.kindIleGit2Desc" },
  { kind: "ile_git_3", titleKey: "settings.memorizationRange.kindIleGit3", descKey: "settings.memorizationRange.kindIleGit3Desc" },
  { kind: "ile_git_5", titleKey: "settings.memorizationRange.kindIleGit5", descKey: "settings.memorizationRange.kindIleGit5Desc" },
  { kind: "ile_git_10", titleKey: "settings.memorizationRange.kindIleGit10", descKey: "settings.memorizationRange.kindIleGit10Desc" },
];

export default function DonusModuScreen() {
  const { colors, settings, updateSettings } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [resetOpen, setResetOpen] = useState(false);

  const currentKind = settings.memorizationRange.kind;
  const activeIleGit = isIleGit(currentKind) ? (currentKind as IleGitKind) : null;
  const rev = settings.revisionCycle;
  const inCycle = completionsInCycle(rev, rev.activeCycle);
  const total = totalCompletions(rev);

  // Selecting a level swaps the entire memorization range to that ile_git
  // variant. We keep the revision cycle state (progress) untouched.
  const chooseLevel = async (kind: IleGitKind) => {
    await updateSettings({
      memorizationRange: { ...settings.memorizationRange, kind },
    });
  };

  const shiftCycle = async (delta: number) => {
    const next = Math.max(1, Math.min(TOTAL_REVISION_CYCLES, rev.activeCycle + delta));
    await updateSettings({
      revisionCycle: setActive(rev, next, rev.activeJuz),
    });
  };

  // Toggling a juz cell:
  //   1. flips its completion for the current cycle,
  //   2. sets it as the active juz (used for quiz scoping).
  // A separate switch is intentionally not offered — the tile itself is
  // the interaction target.
  const onToggleJuz = async (juz: number) => {
    let nextState = toggleCompletion(rev, rev.activeCycle, juz);
    nextState = setActive(nextState, rev.activeCycle, juz);
    await updateSettings({ revisionCycle: nextState });
  };

  const doReset = async () => {
    await updateSettings({ revisionCycle: resetRevisionCycle() });
    setResetOpen(false);
  };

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

        {/* Level selector */}
        <SettingSection title={t("settings.memorizationRange.donusModuLevelSectionTitle")}>
          {OPTIONS.map((opt, i) => {
            const active = activeIleGit === opt.kind;
            return (
              <TouchableOpacity
                key={opt.kind}
                testID={`ilegit-option-${opt.kind}`}
                onPress={() => chooseLevel(opt.kind)}
                activeOpacity={0.7}
                style={[
                  styles.kindRow,
                  i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
                ]}
              >
                <View
                  style={[
                    styles.kindIcon,
                    { backgroundColor: active ? colors.primary : colors.surfaceSecondary },
                  ]}
                >
                  <Ionicons name="flash" size={18} color={active ? "#fff" : colors.textPrimary} />
                </View>
                <View style={styles.kindBody}>
                  <Text style={[styles.kindTitle, { color: colors.textPrimary }]}>
                    {t(opt.titleKey as never)}
                  </Text>
                  <Text style={[styles.kindDesc, { color: colors.textSecondary }]}>
                    {t(opt.descKey as never)}
                  </Text>
                </View>
                <Ionicons
                  name={active ? "radio-button-on" : "radio-button-off"}
                  size={22}
                  color={active ? colors.primary : colors.border}
                />
              </TouchableOpacity>
            );
          })}
        </SettingSection>

        {/* Revision grid — only visible after a level is chosen */}
        {activeIleGit ? (
          <SettingSection title={t("settings.memorizationRange.donusModuGridSectionTitle")}>
            <View style={styles.gridBody}>
              <Text
                testID="revision-total"
                style={[styles.totalHeader, { color: colors.textPrimary }]}
              >
                {t("settings.memorizationRange.totalCompletedGlobal", {
                  done: total,
                  max: TOTAL_REVISION_CYCLES * TOTAL_JUZS,
                })}
              </Text>

              {/* Cycle stepper */}
              <View style={styles.cycleRow}>
                <TouchableOpacity
                  testID="cycle-prev"
                  onPress={() => shiftCycle(-1)}
                  disabled={rev.activeCycle <= 1}
                  style={[
                    styles.cycleBtn,
                    {
                      borderColor: colors.border,
                      backgroundColor: colors.surfaceSecondary,
                      opacity: rev.activeCycle <= 1 ? 0.4 : 1,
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
                      cycle: rev.activeCycle,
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
                  disabled={rev.activeCycle >= TOTAL_REVISION_CYCLES}
                  style={[
                    styles.cycleBtn,
                    {
                      borderColor: colors.border,
                      backgroundColor: colors.surfaceSecondary,
                      opacity: rev.activeCycle >= TOTAL_REVISION_CYCLES ? 0.4 : 1,
                    },
                  ]}
                >
                  <Ionicons name="chevron-forward" size={18} color={colors.textPrimary} />
                </TouchableOpacity>
              </View>

              {/* Juz grid */}
              <RevisionGrid
                cycle={rev.activeCycle}
                activeJuz={rev.activeJuz}
                completions={rev.completions}
                onToggle={onToggleJuz}
              />

              <Text style={[styles.tapHint, { color: colors.textSecondary }]}>
                {t("settings.memorizationRange.donusModuTapHint")}
              </Text>

              <Text style={[styles.activeHint, { color: colors.secondary }]}>
                {t("settings.memorizationRange.donusModuActiveJuzHint", { juz: rev.activeJuz })}
              </Text>

              {/* Reset all progress */}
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
            </View>
          </SettingSection>
        ) : null}
      </ScrollView>

      {/* Reset confirmation */}
      <Modal transparent animationType="fade" visible={resetOpen} onRequestClose={() => setResetOpen(false)}>
        <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
          <View style={[styles.dialog, { backgroundColor: colors.surface, borderColor: colors.border }]}>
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
              <Button title={t("common.cancel")} variant="secondary" fullWidth onPress={() => setResetOpen(false)} />
              <View style={{ height: 8 }} />
              <Button title={t("common.reset")} fullWidth onPress={doReset} />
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
  intro: { fontSize: 13, lineHeight: 19, marginBottom: 18, marginTop: -4 },
  kindRow: {
    minHeight: 58,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 11,
    gap: 12,
  },
  kindIcon: {
    width: 34, height: 34, borderRadius: 10,
    alignItems: "center", justifyContent: "center",
  },
  kindBody: { flex: 1 },
  kindTitle: { fontSize: 15, fontWeight: "700", letterSpacing: -0.1 },
  kindDesc: { fontSize: 12, marginTop: 2, lineHeight: 16 },
  gridBody: { padding: 14 },
  totalHeader: { fontSize: 13, fontWeight: "700", marginBottom: 12 },
  cycleRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 14 },
  cycleBtn: {
    width: 40, height: 40, borderRadius: 10, borderWidth: 1,
    alignItems: "center", justifyContent: "center",
  },
  cycleLabelWrap: {
    flex: 1, borderRadius: 12, borderWidth: 1,
    paddingHorizontal: 12, paddingVertical: 8, alignItems: "center",
  },
  cycleLabel: { fontSize: 13, fontWeight: "800", letterSpacing: 0.3 },
  cycleSubLabel: { fontSize: 11, fontWeight: "600", marginTop: 1 },
  tapHint: { fontSize: 11, lineHeight: 15, marginTop: 12, fontStyle: "italic" },
  activeHint: { fontSize: 12, fontWeight: "600", lineHeight: 16, marginTop: 10 },
  resetLink: {
    marginTop: 16,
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
    width: "100%", maxWidth: 360,
    borderRadius: 20, borderWidth: 1, padding: 22, alignItems: "center",
  },
  dialogIcon: {
    width: 56, height: 56, borderRadius: 16,
    alignItems: "center", justifyContent: "center", marginBottom: 12,
  },
  dialogTitle: { fontSize: 18, fontWeight: "700", textAlign: "center" },
  dialogText: { fontSize: 13, lineHeight: 19, marginTop: 6, textAlign: "center" },
  dialogBtns: { marginTop: 16, width: "100%" },
});
