/**
 * Memorization Range picker screen — Turkish hifz workflow.
 *
 * Route: `/settings/memorization-range`
 *
 * 9 range kinds + a passive-organiser Revision Cycle grid for İle Git modes.
 *
 * The Revision Cycle section is a strict **read-and-write UI over user state**:
 *   • Never auto-advances the user.
 *   • The user picks any cycle (1–20) and any juz (1–30) freely.
 *   • Completion is a manual switch on the active juz that toggles on/off.
 *   • Total progress is displayed but never enforced.
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { Modal, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/src/components/Button";
import { ScreenHeader } from "@/src/components/Common";
import { IleGitLevelPicker } from "@/src/components/settings/IleGitLevelPicker";
import { NumberStepper } from "@/src/components/settings/NumberStepper";
import { RevisionGrid } from "@/src/components/settings/RevisionGrid";
import { SettingRow, SettingSection } from "@/src/components/settings/SettingRow";
import { SurahMultiSelect } from "@/src/components/settings/SurahMultiSelect";
import { useTheme } from "@/src/context/ThemeContext";
import { TOTAL_JUZS } from "@/src/data/ayahs";
import { t } from "@/src/i18n";
import { MemorizationRange, MemorizationRangeKind, TOTAL_REVISION_CYCLES } from "@/src/types";
import {
  completionsInCycle,
  computeScope,
  isCompleted,
  isIleGit,
  resetRevisionCycle,
  setActive,
  toggleCompletion,
  totalCompletions,
} from "@/src/utils/memorization-range";
import { clearInProgress, loadInProgress } from "@/src/utils/progress";

interface KindOption {
  kind: MemorizationRangeKind;
  titleKey: string;
  descKey: string;
  icon: keyof typeof Ionicons.glyphMap;
}

const GENERAL_KINDS: KindOption[] = [
  { kind: "all", titleKey: "settings.memorizationRange.kindAll", descKey: "settings.memorizationRange.kindAllDesc", icon: "book" },
];
const JUZ_KINDS: KindOption[] = [
  { kind: "single_juz", titleKey: "settings.memorizationRange.kindSingleJuz", descKey: "settings.memorizationRange.kindSingleJuzDesc", icon: "library" },
  { kind: "multiple_juz", titleKey: "settings.memorizationRange.kindMultipleJuz", descKey: "settings.memorizationRange.kindMultipleJuzDesc", icon: "layers" },
  { kind: "individual_surahs", titleKey: "settings.memorizationRange.kindIndividualSurahs", descKey: "settings.memorizationRange.kindIndividualSurahsDesc", icon: "list" },
];

// Human-readable label for the currently-selected İle Git level, used as
// the subtitle of the collapsed "Dönüş Modu" row.
function ileGitLabel(kind: MemorizationRangeKind | null): string | null {
  switch (kind) {
    case "ile_git_1": return t("settings.memorizationRange.kindIleGit1");
    case "ile_git_2": return t("settings.memorizationRange.kindIleGit2");
    case "ile_git_3": return t("settings.memorizationRange.kindIleGit3");
    case "ile_git_5": return t("settings.memorizationRange.kindIleGit5");
    case "ile_git_10": return t("settings.memorizationRange.kindIleGit10");
    default: return null;
  }
}

const SCOPE_SIZE_WARN_THRESHOLD = 8;

export default function MemorizationRangeScreen() {
  const { colors, settings, updateSettings } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [draft, setDraft] = useState<MemorizationRange>(settings.memorizationRange);
  const [inProgressWarn, setInProgressWarn] = useState(false);
  const [surahPickerOpen, setSurahPickerOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [ileGitPickerOpen, setIleGitPickerOpen] = useState(false);

  const scope = useMemo(
    () => computeScope(draft, settings.revisionCycle),
    [draft, settings.revisionCycle],
  );
  const tooSmall = scope.ayahs.length < SCOPE_SIZE_WARN_THRESHOLD && !scope.isAll;
  const hasChanged = JSON.stringify(draft) !== JSON.stringify(settings.memorizationRange);
  const currentIleGit = isIleGit(draft.kind);

  const setKind = (kind: MemorizationRangeKind) => setDraft((d) => ({ ...d, kind }));
  const patch = (p: Partial<MemorizationRange>) => setDraft((d) => ({ ...d, ...p }));

  // ── Revision cycle writes go straight through updateSettings — no draft.
  //    They are user intent, not something that should require "Apply".
  const shiftCycle = async (delta: number) => {
    const next = Math.max(1, Math.min(TOTAL_REVISION_CYCLES, settings.revisionCycle.activeCycle + delta));
    await updateSettings({
      revisionCycle: setActive(settings.revisionCycle, next, settings.revisionCycle.activeJuz),
    });
  };
  const selectJuz = async (juz: number) => {
    await updateSettings({
      revisionCycle: setActive(settings.revisionCycle, settings.revisionCycle.activeCycle, juz),
    });
  };
  const toggleActiveCompletion = async () => {
    await updateSettings({
      revisionCycle: toggleCompletion(
        settings.revisionCycle,
        settings.revisionCycle.activeCycle,
        settings.revisionCycle.activeJuz,
      ),
    });
  };
  const doReset = async () => {
    await updateSettings({ revisionCycle: resetRevisionCycle() });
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
    await updateSettings({ memorizationRange: draft });
    router.back();
  };

  const renderKindGroup = (options: KindOption[]) =>
    options.map((opt, i) => {
      const active = draft.kind === opt.kind;
      return (
        <TouchableOpacity
          key={opt.kind}
          testID={`range-kind-${opt.kind}`}
          onPress={() => setKind(opt.kind)}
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
            <Ionicons name={opt.icon} size={18} color={active ? "#fff" : colors.textPrimary} />
          </View>
          <View style={styles.kindBody}>
            <Text style={[styles.kindTitle, { color: colors.textPrimary }]}>{t(opt.titleKey as never)}</Text>
            <Text style={[styles.kindDesc, { color: colors.textSecondary }]}>{t(opt.descKey as never)}</Text>
          </View>
          <Ionicons
            name={active ? "radio-button-on" : "radio-button-off"}
            size={22}
            color={active ? colors.primary : colors.border}
          />
        </TouchableOpacity>
      );
    });

  const rev = settings.revisionCycle;
  const activeCompleted = isCompleted(rev, rev.activeCycle, rev.activeJuz);
  const inCycle = completionsInCycle(rev, rev.activeCycle);
  const total = totalCompletions(rev);

  return (
    <SafeAreaView
      edges={["top", "bottom"]}
      style={[styles.safe, { backgroundColor: colors.background }]}
      testID="memorization-range-screen"
    >
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: 28 + insets.bottom }]}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader title={t("settings.memorizationRange.title")} onBack={() => router.back()} />

        <Text style={[styles.intro, { color: colors.textSecondary }]}>
          {t("settings.memorizationRange.description")}
        </Text>

        {/* ── Three grouped kind lists ── */}
        <SettingSection title={t("settings.memorizationRange.generalHeader")}>
          {renderKindGroup(GENERAL_KINDS)}
        </SettingSection>
        <SettingSection title={t("settings.memorizationRange.juzHeader")}>
          {renderKindGroup(JUZ_KINDS)}
        </SettingSection>

        {/* Dönüş Modu — single collapsed row that opens a picker modal */}
        <SettingSection
          title={t("settings.memorizationRange.ileGitHeader")}
          footer={t("settings.memorizationRange.ileGitFooter")}
        >
          <SettingRow
            testID="open-ilegit-picker"
            icon="flash"
            iconColor={currentIleGit ? colors.primary : colors.secondary}
            title={t("settings.memorizationRange.donusModuRowTitle")}
            subtitle={
              currentIleGit
                ? t("settings.memorizationRange.donusModuActive", {
                    label: ileGitLabel(draft.kind) ?? "",
                  })
                : t("settings.memorizationRange.donusModuNotSelected")
            }
            showChevron
            onPress={() => setIleGitPickerOpen(true)}
          />
        </SettingSection>

        {/* ── Kind-specific inputs ── */}
        {draft.kind === "single_juz" ? (
          <SettingSection
            title={t("settings.memorizationRange.singleJuzLabel")}
            footer={t("settings.memorizationRange.singleJuzHelp")}
          >
            <View style={styles.padded}>
              <NumberStepper
                testID="range-single-juz"
                value={draft.singleJuz ?? 1}
                min={1}
                max={TOTAL_JUZS}
                suffix={t("common.juz")}
                onChange={(v) => patch({ singleJuz: v })}
              />
            </View>
          </SettingSection>
        ) : null}

        {draft.kind === "multiple_juz" ? (
          <SettingSection title={t("settings.memorizationRange.multipleJuzLabel")}>
            <View style={[styles.padded, { gap: 14 }]}>
              <NumberStepper
                testID="range-juz-start"
                label={t("settings.memorizationRange.juzStartLabel")}
                value={draft.juzStart ?? 1}
                min={1}
                max={TOTAL_JUZS}
                suffix={t("common.juz")}
                onChange={(v) => patch({ juzStart: v })}
              />
              <NumberStepper
                testID="range-juz-end"
                label={t("settings.memorizationRange.juzEndLabel")}
                value={draft.juzEnd ?? TOTAL_JUZS}
                min={1}
                max={TOTAL_JUZS}
                suffix={t("common.juz")}
                onChange={(v) => patch({ juzEnd: v })}
              />
            </View>
          </SettingSection>
        ) : null}

        {draft.kind === "individual_surahs" ? (
          <SettingSection title={t("settings.memorizationRange.surahsLabel")}>
            <View style={styles.padded}>
              <Text style={[styles.summaryText, { color: colors.textSecondary, marginBottom: 10 }]}>
                {draft.surahs && draft.surahs.length > 0
                  ? t("settings.memorizationRange.surahsSelected", { count: draft.surahs.length })
                  : t("settings.memorizationRange.surahsNone")}
              </Text>
              <Button
                testID="open-surah-picker"
                title={t("settings.memorizationRange.surahsSelectBtn")}
                variant="secondary"
                fullWidth
                icon={<Ionicons name="list" size={16} color={colors.textPrimary} />}
                onPress={() => setSurahPickerOpen(true)}
              />
            </View>
          </SettingSection>
        ) : null}

        {/* ── Revision grid (İle Git only) — no section title per user request ── */}
        {currentIleGit ? (
          <View
            style={[
              styles.gridCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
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
              <Text style={[styles.gridTitle, { color: colors.textSecondary }]}>
                {t("settings.memorizationRange.juzGridTitle").toUpperCase()}
              </Text>
              <RevisionGrid
                cycle={rev.activeCycle}
                activeJuz={rev.activeJuz}
                completions={rev.completions}
                onSelect={selectJuz}
              />

              {/* Active juz + completion toggle */}
              <View
                style={[
                  styles.activeCard,
                  {
                    backgroundColor: colors.surfaceSecondary,
                    borderColor: activeCompleted ? colors.primary : colors.border,
                  },
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={[styles.activeCardLabel, { color: colors.textSecondary }]}>
                    {t("settings.memorizationRange.activeJuzLabel").toUpperCase()}
                  </Text>
                  <Text style={[styles.activeCardValue, { color: colors.textPrimary }]}>
                    {t("settings.memorizationRange.activeJuzValue", {
                      cycle: rev.activeCycle,
                      juz: rev.activeJuz,
                    })}
                  </Text>
                  <Text style={[styles.markLabel, { color: colors.textSecondary }]} numberOfLines={2}>
                    {t("settings.memorizationRange.markCompletedSwitch")}
                  </Text>
                </View>
                <Switch
                  testID="mark-completed-switch"
                  value={activeCompleted}
                  onValueChange={toggleActiveCompletion}
                  trackColor={{ false: colors.border, true: colors.primary }}
                  thumbColor="#fff"
                />
              </View>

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
        ) : null}

        {/* ── Live scope summary ── */}
        <View
          style={[
            styles.summary,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
          testID="range-summary"
        >
          <Ionicons
            name={scope.isAll ? "book" : currentIleGit ? "flash" : "compass"}
            size={20}
            color={colors.secondary}
          />
          <View style={{ flex: 1 }}>
            <Text style={[styles.summaryTitle, { color: colors.textPrimary }]}>
              {t("settings.memorizationRange.activeSummary", { label: scope.label })}
            </Text>
            <Text style={[styles.summaryText, { color: colors.textSecondary }]}>
              {t("settings.memorizationRange.scopeSize", {
                count: scope.ayahs.length,
                pages: scope.pages.length,
                juzs: scope.juzs.length,
              })}
            </Text>
            {tooSmall ? (
              <View style={styles.warnRow}>
                <Ionicons name="warning" size={13} color={colors.error} />
                <Text style={[styles.warnText, { color: colors.error }]}>
                  {t("settings.memorizationRange.tooSmallWarning")}
                </Text>
              </View>
            ) : null}
          </View>
        </View>

        <View style={{ height: 20 }} />
        <Button
          testID="range-apply-btn"
          title={t("settings.memorizationRange.applyBtn")}
          fullWidth
          disabled={!hasChanged}
          icon={<Ionicons name="checkmark" size={18} color={colors.textOnPrimary} />}
          onPress={apply}
        />
      </ScrollView>

      {/* Modals */}
      <SurahMultiSelect
        visible={surahPickerOpen}
        initialSelection={draft.surahs ?? []}
        onCancel={() => setSurahPickerOpen(false)}
        onDone={(surahs) => {
          patch({ surahs });
          setSurahPickerOpen(false);
        }}
      />

      <IleGitLevelPicker
        visible={ileGitPickerOpen}
        currentKind={draft.kind}
        onCancel={() => setIleGitPickerOpen(false)}
        onSelect={(kind) => {
          setKind(kind);
          setIleGitPickerOpen(false);
        }}
      />

      <SmallDialog
        visible={resetOpen}
        icon="warning"
        iconColor={colors.error}
        title={t("settings.memorizationRange.resetCycleConfirmTitle")}
        text={t("settings.memorizationRange.resetCycleConfirmText")}
        cancelText={t("common.cancel")}
        confirmText={t("common.reset")}
        onCancel={() => setResetOpen(false)}
        onConfirm={doReset}
      />

      <SmallDialog
        visible={inProgressWarn}
        icon="warning"
        iconColor={colors.secondary}
        title={t("settings.memorizationRange.inProgressWarningTitle")}
        text={t("settings.memorizationRange.inProgressWarningText")}
        cancelText={t("settings.memorizationRange.inProgressCancel")}
        confirmText={t("settings.memorizationRange.inProgressContinue")}
        onCancel={() => setInProgressWarn(false)}
        onConfirm={async () => {
          setInProgressWarn(false);
          await commit();
        }}
      />
    </SafeAreaView>
  );
}

// ─────────────────────────────────────────────────────────────────
interface DialogProps {
  visible: boolean;
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  title: string;
  text: string;
  cancelText?: string;
  confirmText: string;
  onCancel?: () => void;
  onConfirm: () => void;
}
function SmallDialog({
  visible, icon, iconColor, title, text, cancelText, confirmText, onCancel, onConfirm,
}: DialogProps) {
  const { colors } = useTheme();
  return (
    <Modal transparent animationType="fade" visible={visible} onRequestClose={onCancel ?? onConfirm}>
      <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
        <View style={[styles.dialog, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={[styles.dialogIcon, { backgroundColor: iconColor + "1F" }]}>
            <Ionicons name={icon} size={26} color={iconColor} />
          </View>
          <Text style={[styles.dialogTitle, { color: colors.textPrimary }]}>{title}</Text>
          <Text style={[styles.dialogText, { color: colors.textSecondary }]}>{text}</Text>
          <View style={styles.dialogBtns}>
            {onCancel && cancelText ? (
              <>
                <Button title={cancelText} variant="secondary" fullWidth onPress={onCancel} />
                <View style={{ height: 8 }} />
              </>
            ) : null}
            <Button title={confirmText} fullWidth onPress={onConfirm} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 20 },
  intro: { fontSize: 13, lineHeight: 19, marginBottom: 18, marginTop: -4 },
  kindRow: {
    minHeight: 62,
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
  kindTitle: { fontSize: 15, fontWeight: "600" },
  kindDesc: { fontSize: 12, marginTop: 2, lineHeight: 16 },
  padded: { padding: 14 },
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
  gridTitle: { fontSize: 11, fontWeight: "700", letterSpacing: 1.3, marginBottom: 8 },
  activeCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    marginTop: 14,
  },
  activeCardLabel: { fontSize: 10, fontWeight: "700", letterSpacing: 1 },
  activeCardValue: { fontSize: 18, fontWeight: "800", marginTop: 2, letterSpacing: -0.3 },
  markLabel: { fontSize: 11, marginTop: 6, lineHeight: 16 },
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
  summary: {
    marginTop: 8,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
  },
  summaryTitle: { fontSize: 14, fontWeight: "700" },
  summaryText: { fontSize: 12, marginTop: 4 },
  warnRow: { flexDirection: "row", alignItems: "center", gap: 5, marginTop: 6 },
  warnText: { fontSize: 11, fontWeight: "600", flex: 1 },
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
