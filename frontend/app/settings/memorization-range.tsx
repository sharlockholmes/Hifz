/**
 * Memorization Range picker screen — Turkish hifz workflow.
 *
 * Route: `/settings/memorization-range`
 *
 * 9 range kinds grouped into 3 sections:
 *   • Genel:      Tüm Kuran
 *   • Cüz bazlı:  Tek Cüz, Çoklu Cüz, Belirli Sureler
 *   • İle Git:    1/2/3/5/10 ile git — last N pages of the *current* juz
 *                 (the juz cursor lives in RevisionCycleState so switching
 *                 between ile_git levels keeps the same revision progress).
 *
 * When an ile_git kind is active the screen shows the revision cycle
 * status (Cycle X/20, Current Juz Y) and a "Bu Cüzü Tamamladım" button
 * that advances the cursor.
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/src/components/Button";
import { ScreenHeader } from "@/src/components/Common";
import { NumberStepper } from "@/src/components/settings/NumberStepper";
import { SettingSection } from "@/src/components/settings/SettingRow";
import { SurahMultiSelect } from "@/src/components/settings/SurahMultiSelect";
import { useTheme } from "@/src/context/ThemeContext";
import { TOTAL_JUZS } from "@/src/data/ayahs";
import { t } from "@/src/i18n";
import { MemorizationRange, MemorizationRangeKind, TOTAL_REVISION_CYCLES } from "@/src/types";
import {
  advanceRevisionCycle,
  computeScope,
  isIleGit,
  resetRevisionCycle,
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

const ILE_GIT_KINDS: KindOption[] = [
  { kind: "ile_git_1", titleKey: "settings.memorizationRange.kindIleGit1", descKey: "settings.memorizationRange.kindIleGit1Desc", icon: "flash" },
  { kind: "ile_git_2", titleKey: "settings.memorizationRange.kindIleGit2", descKey: "settings.memorizationRange.kindIleGit2Desc", icon: "flash" },
  { kind: "ile_git_3", titleKey: "settings.memorizationRange.kindIleGit3", descKey: "settings.memorizationRange.kindIleGit3Desc", icon: "flash" },
  { kind: "ile_git_5", titleKey: "settings.memorizationRange.kindIleGit5", descKey: "settings.memorizationRange.kindIleGit5Desc", icon: "flash" },
  { kind: "ile_git_10", titleKey: "settings.memorizationRange.kindIleGit10", descKey: "settings.memorizationRange.kindIleGit10Desc", icon: "flash" },
];

const SCOPE_SIZE_WARN_THRESHOLD = 8;

export default function MemorizationRangeScreen() {
  const { colors, settings, updateSettings } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [draft, setDraft] = useState<MemorizationRange>(settings.memorizationRange);
  const [inProgressWarn, setInProgressWarn] = useState(false);
  const [surahPickerOpen, setSurahPickerOpen] = useState(false);
  const [completeJuzOpen, setCompleteJuzOpen] = useState(false);
  const [completeJuzDone, setCompleteJuzDone] = useState<{ prev: number; next: number } | null>(null);
  const [cycleDone, setCycleDone] = useState<{ prevCycle: number; nextCycle: number } | null>(null);

  const scope = useMemo(
    () => computeScope(draft, settings.revisionCycle),
    [draft, settings.revisionCycle],
  );
  const tooSmall = scope.ayahs.length < SCOPE_SIZE_WARN_THRESHOLD && !scope.isAll;
  const hasChanged = JSON.stringify(draft) !== JSON.stringify(settings.memorizationRange);
  const currentIleGit = isIleGit(draft.kind);

  const setKind = (kind: MemorizationRangeKind) => setDraft((d) => ({ ...d, kind }));
  const patch = (p: Partial<MemorizationRange>) => setDraft((d) => ({ ...d, ...p }));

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

  const completeCurrentJuz = async () => {
    const prevJuz = settings.revisionCycle.currentJuz;
    const prevCycle = settings.revisionCycle.currentCycle;
    const next = advanceRevisionCycle(settings.revisionCycle, TOTAL_REVISION_CYCLES);
    await updateSettings({ revisionCycle: next });
    setCompleteJuzOpen(false);
    if (next.currentCycle !== prevCycle) {
      setCycleDone({ prevCycle, nextCycle: next.currentCycle });
    } else {
      setCompleteJuzDone({ prev: prevJuz, next: next.currentJuz });
    }
  };

  const resetCycle = async () => {
    await updateSettings({ revisionCycle: resetRevisionCycle() });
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
    });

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

        <SettingSection
          title={t("settings.memorizationRange.ileGitHeader")}
          footer={t("settings.memorizationRange.ileGitFooter")}
        >
          {renderKindGroup(ILE_GIT_KINDS)}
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

        {/* ── Revision cycle status (ile_git only) ── */}
        {currentIleGit ? (
          <SettingSection title={t("settings.memorizationRange.cycleTitle")}>
            <View style={styles.padded}>
              <View style={styles.cycleHeaderRow}>
                <View
                  style={[
                    styles.cycleBadge,
                    { backgroundColor: colors.primary + "1F", borderColor: colors.primary },
                  ]}
                >
                  <Ionicons name="repeat" size={14} color={colors.primary} />
                  <Text style={[styles.cycleBadgeText, { color: colors.primary }]}>
                    {t("settings.memorizationRange.cycleActive", {
                      cycle: settings.revisionCycle.currentCycle,
                      total: TOTAL_REVISION_CYCLES,
                    })}
                  </Text>
                </View>
                <TouchableOpacity
                  testID="range-cycle-reset"
                  onPress={resetCycle}
                  hitSlop={10}
                  style={[styles.resetIcon, { borderColor: colors.border }]}
                >
                  <Ionicons name="refresh" size={14} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>

              <View
                style={[
                  styles.currentJuzCard,
                  { backgroundColor: colors.surfaceSecondary, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.currentJuzLabel, { color: colors.textSecondary }]}>
                  {t("settings.memorizationRange.currentJuzTitle")}
                </Text>
                <Text style={[styles.currentJuzValue, { color: colors.textPrimary }]}>
                  {t("settings.memorizationRange.currentJuzValue", {
                    juz: settings.revisionCycle.currentJuz,
                  })}
                </Text>
                <Text style={[styles.totalCompleted, { color: colors.textSecondary }]}>
                  {t("settings.memorizationRange.totalCompleted", {
                    count: settings.revisionCycle.totalJuzCompleted,
                  })}
                </Text>
              </View>

              <View style={{ height: 12 }} />

              <Button
                testID="range-complete-juz"
                title={t("settings.memorizationRange.completeJuzBtn")}
                fullWidth
                icon={<Ionicons name="checkmark-circle" size={18} color={colors.textOnPrimary} />}
                onPress={() => setCompleteJuzOpen(true)}
              />
            </View>
          </SettingSection>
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

      {/* Surah picker modal */}
      <SurahMultiSelect
        visible={surahPickerOpen}
        initialSelection={draft.surahs ?? []}
        onCancel={() => setSurahPickerOpen(false)}
        onDone={(surahs) => {
          patch({ surahs });
          setSurahPickerOpen(false);
        }}
      />

      {/* Complete Juz confirmation */}
      <SmallDialog
        visible={completeJuzOpen}
        icon="checkmark-circle"
        iconColor={colors.primary}
        title={t("settings.memorizationRange.completeJuzConfirmTitle")}
        text={t("settings.memorizationRange.completeJuzConfirmText", {
          juz: settings.revisionCycle.currentJuz,
        })}
        cancelText={t("common.cancel")}
        confirmText={t("common.ok")}
        onCancel={() => setCompleteJuzOpen(false)}
        onConfirm={completeCurrentJuz}
      />

      {/* Juz Completed toast */}
      <SmallDialog
        visible={completeJuzDone !== null}
        icon="trophy"
        iconColor={colors.secondary}
        title={t("settings.memorizationRange.completeJuzDoneTitle")}
        text={
          completeJuzDone
            ? t("settings.memorizationRange.completeJuzDoneText", {
                prev: completeJuzDone.prev,
                next: completeJuzDone.next,
              })
            : ""
        }
        confirmText={t("common.ok")}
        onConfirm={() => setCompleteJuzDone(null)}
      />

      {/* Cycle finished toast */}
      <SmallDialog
        visible={cycleDone !== null}
        icon="ribbon"
        iconColor={colors.secondary}
        title={t("settings.memorizationRange.cycleFinishedTitle")}
        text={
          cycleDone
            ? t("settings.memorizationRange.cycleFinishedText", {
                cycle: cycleDone.prevCycle,
                next: cycleDone.nextCycle,
              })
            : ""
        }
        confirmText={t("common.ok")}
        onConfirm={() => setCycleDone(null)}
      />

      {/* In-progress warning modal */}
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
// Small reusable dialog. Kept inline to avoid a new file for a trivial
// component — if a third screen needs it we'll extract it.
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
  visible,
  icon,
  iconColor,
  title,
  text,
  cancelText,
  confirmText,
  onCancel,
  onConfirm,
}: DialogProps) {
  const { colors } = useTheme();
  return (
    <Modal transparent animationType="fade" visible={visible} onRequestClose={onCancel ?? onConfirm}>
      <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
        <View
          style={[
            styles.dialog,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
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
  intro: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 18,
    marginTop: -4,
  },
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
  kindTitle: {
    fontSize: 15,
    fontWeight: "600",
  },
  kindDesc: {
    fontSize: 12,
    marginTop: 2,
    lineHeight: 16,
  },
  padded: {
    padding: 14,
  },
  cycleHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  cycleBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  cycleBadgeText: { fontSize: 12, fontWeight: "700" },
  resetIcon: {
    width: 30, height: 30,
    borderRadius: 8, borderWidth: 1,
    alignItems: "center", justifyContent: "center",
  },
  currentJuzCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    alignItems: "center",
  },
  currentJuzLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  currentJuzValue: {
    fontSize: 30,
    fontWeight: "800",
    marginTop: 4,
    letterSpacing: -0.5,
  },
  totalCompleted: {
    fontSize: 12,
    marginTop: 6,
  },
  summary: {
    marginTop: 8,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
  },
  summaryTitle: {
    fontSize: 14,
    fontWeight: "700",
  },
  summaryText: {
    fontSize: 12,
    marginTop: 4,
  },
  warnRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 6,
  },
  warnText: {
    fontSize: 11,
    fontWeight: "600",
    flex: 1,
  },
  overlay: {
    flex: 1,
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
  },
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
  dialogTitle: {
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
  },
  dialogText: {
    fontSize: 13,
    lineHeight: 19,
    marginTop: 6,
    textAlign: "center",
  },
  dialogBtns: {
    marginTop: 16,
    width: "100%",
  },
});
