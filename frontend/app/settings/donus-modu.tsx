/**
 * Dönüş Modu — the ONE and ONLY configuration screen for the Turkish
 * revision workflow.
 *
 * Route: `/settings/donus-modu`
 *
 * Layout (top → bottom):
 *   1. Level selector (1 / 2 / 3 / 5 / 10 ile git) — how many trailing
 *      pages of the active juz to scope the quiz to.
 *   2. 20 Dönüş × 30 Cüz grid — tap a juz to pick it as the active
 *      focus (and toggle its completion for the current cycle).
 *   3. Cycle stepper (previous / next).
 *   4. Reset link.
 *   5. Uygula button — commits the draft to persistent settings.
 *
 * Everything on this screen is DRAFT-only until Uygula is pressed. If the
 * user leaves without applying, their taps are discarded.
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/src/components/Button";
import { ScreenHeader } from "@/src/components/Common";
import { RevisionGrid } from "@/src/components/settings/RevisionGrid";
import { SettingSection } from "@/src/components/settings/SettingRow";
import { useTheme } from "@/src/context/ThemeContext";
import { TOTAL_JUZS } from "@/src/data/ayahs";
import { t } from "@/src/i18n";
import {
  MemorizationRangeKind,
  RevisionCycleState,
  TOTAL_REVISION_CYCLES,
} from "@/src/types";
import {
  completionsInCycle,
  ileGitPageCount,
  isDonusModu,
  resetRevisionCycle,
  setActive,
  toggleCompletion,
  totalCompletions,
} from "@/src/utils/memorization-range";
import { clearInProgress, loadInProgress } from "@/src/utils/progress";

type IleGitKind = Extract<
  MemorizationRangeKind,
  "ile_git_1" | "ile_git_2" | "ile_git_3" | "ile_git_5" | "ile_git_10"
>;

interface LevelOption {
  kind: IleGitKind;
  n: number;
  titleKey: string;
  descKey: string;
}

const LEVEL_OPTIONS: LevelOption[] = [
  { kind: "ile_git_1", n: 1, titleKey: "settings.memorizationRange.kindIleGit1", descKey: "settings.memorizationRange.kindIleGit1Desc" },
  { kind: "ile_git_2", n: 2, titleKey: "settings.memorizationRange.kindIleGit2", descKey: "settings.memorizationRange.kindIleGit2Desc" },
  { kind: "ile_git_3", n: 3, titleKey: "settings.memorizationRange.kindIleGit3", descKey: "settings.memorizationRange.kindIleGit3Desc" },
  { kind: "ile_git_5", n: 5, titleKey: "settings.memorizationRange.kindIleGit5", descKey: "settings.memorizationRange.kindIleGit5Desc" },
  { kind: "ile_git_10", n: 10, titleKey: "settings.memorizationRange.kindIleGit10", descKey: "settings.memorizationRange.kindIleGit10Desc" },
];

// Pick the default level to show when opening the screen for the first
// time — 1 ile git is the traditional starting point.
function defaultLevel(kind: MemorizationRangeKind): IleGitKind {
  if (isDonusModu(kind)) return kind as IleGitKind;
  return "ile_git_1";
}

export default function DonusModuScreen() {
  const { colors, settings, updateSettings } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // Draft state — nothing is persisted until Uygula is pressed.
  const [level, setLevel] = useState<IleGitKind>(defaultLevel(settings.memorizationRange.kind));
  const [draft, setDraft] = useState<RevisionCycleState>(settings.revisionCycle);
  const [resetOpen, setResetOpen] = useState(false);
  const [inProgressWarn, setInProgressWarn] = useState(false);

  const inCycle = completionsInCycle(draft, draft.activeCycle);
  const total = totalCompletions(draft);
  const pagesN = useMemo(() => ileGitPageCount(level) ?? 1, [level]);

  const shiftCycle = (delta: number) => {
    const next = Math.max(1, Math.min(TOTAL_REVISION_CYCLES, draft.activeCycle + delta));
    setDraft((d) => setActive(d, next, d.activeJuz));
  };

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
    const existing = await loadInProgress();
    if (existing) {
      setInProgressWarn(true);
      return;
    }
    await commit();
  };

  const commit = async () => {
    await clearInProgress();
    await updateSettings({
      memorizationRange: { ...settings.memorizationRange, kind: level },
      revisionCycle: draft,
    });
    router.back();
  };

  const alreadyActive =
    settings.memorizationRange.kind === level &&
    JSON.stringify(settings.revisionCycle) === JSON.stringify(draft);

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

        {/* ── Level selector ── */}
        <SettingSection title={t("settings.memorizationRange.donusModuLevelSectionTitle")}>
          {LEVEL_OPTIONS.map((opt, i) => {
            const active = level === opt.kind;
            return (
              <TouchableOpacity
                key={opt.kind}
                testID={`ilegit-option-${opt.kind}`}
                onPress={() => setLevel(opt.kind)}
                activeOpacity={0.7}
                style={[
                  styles.kindRow,
                  i > 0 && {
                    borderTopWidth: StyleSheet.hairlineWidth,
                    borderTopColor: colors.border,
                  },
                ]}
              >
                <View
                  style={[
                    styles.kindIcon,
                    { backgroundColor: active ? colors.primary : colors.surfaceSecondary },
                  ]}
                >
                  <Ionicons
                    name="flash"
                    size={18}
                    color={active ? "#fff" : colors.textPrimary}
                  />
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

        {/* ── Cycle stepper + grid ── */}
        <SettingSection title={t("settings.memorizationRange.donusModuGridSectionTitle")}>
          <View style={styles.gridBody}>
            <Text testID="revision-total" style={[styles.totalText, { color: colors.textPrimary }]}>
              {t("settings.memorizationRange.totalCompletedGlobal", {
                done: total,
                max: TOTAL_REVISION_CYCLES * TOTAL_JUZS,
              })}
            </Text>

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

            <RevisionGrid
              cycle={draft.activeCycle}
              activeJuz={draft.activeJuz}
              completions={draft.completions}
              onToggle={onToggleJuz}
            />

            <Text style={[styles.tapHint, { color: colors.textSecondary }]}>
              {t("settings.memorizationRange.donusModuTapHint")}
            </Text>

            <Text style={[styles.activeHint, { color: colors.secondary }]}>
              {t("settings.memorizationRange.donusModuActiveJuzHint", {
                juz: draft.activeJuz,
                n: pagesN,
              })}
            </Text>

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

        <View style={{ height: 20 }} />

        <Button
          testID="donus-modu-apply-btn"
          title={t("settings.memorizationRange.applyBtn")}
          fullWidth
          disabled={alreadyActive}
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
            style={[styles.dialog, { backgroundColor: colors.surface, borderColor: colors.border }]}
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
            style={[styles.dialog, { backgroundColor: colors.surface, borderColor: colors.border }]}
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
  kindRow: {
    minHeight: 62,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 11,
    gap: 12,
  },
  kindIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  kindBody: { flex: 1 },
  kindTitle: { fontSize: 15, fontWeight: "700", letterSpacing: -0.1 },
  kindDesc: { fontSize: 12, marginTop: 2, lineHeight: 16 },
  gridBody: { padding: 14 },
  totalText: { fontSize: 13, fontWeight: "700", marginBottom: 12 },
  cycleRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 14 },
  cycleBtn: {
    width: 40,
    height: 40,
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
    paddingVertical: 8,
    alignItems: "center",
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
