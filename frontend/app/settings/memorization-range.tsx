/**
 * Memorization Range picker screen — Turkish hifz workflow.
 *
 * Route: `/settings/memorization-range`
 *
 * Kinds supported here:
 *   • Tüm Kuran (all)
 *   • Tek Cüz / Çoklu Cüz / Belirli Sureler
 *   • Dönüş Modu → opens a dedicated sub-screen with the 20 × 30 grid
 *
 * The İle Git level picker + revision grid live on `/settings/donus-modu`
 * to keep this hub screen focused on picking a *type* of range.
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/src/components/Button";
import { ScreenHeader } from "@/src/components/Common";
import { NumberStepper } from "@/src/components/settings/NumberStepper";
import { SettingRow, SettingSection } from "@/src/components/settings/SettingRow";
import { SurahMultiSelect } from "@/src/components/settings/SurahMultiSelect";
import { useTheme } from "@/src/context/ThemeContext";
import { TOTAL_JUZS } from "@/src/data/ayahs";
import { t } from "@/src/i18n";
import { useNavigationLock } from "@/src/hooks/use-navigation-lock";
import { MemorizationRange, MemorizationRangeKind } from "@/src/types";
import {
  computeScope,
  ileGitPageCount,
  isDonusModu,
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

// Human-readable label for the currently-selected Dönüş Modu state.
// Shown as the subtitle on the collapsed "Dönüş Modu" row.
function donusModuLabel(
  kind: MemorizationRangeKind,
  cycle: number,
  juz: number,
): string | null {
  const n = ileGitPageCount(kind);
  if (n === null) return null;
  const levelLabel = t(`settings.memorizationRange.kindIleGit${n}` as never);
  return t("settings.memorizationRange.donusModuActiveDetail", {
    label: levelLabel,
    cycle,
    juz,
  });
}

export default function MemorizationRangeScreen() {
  const { colors, settings, updateSettings } = useTheme();
  const router = useRouter();
  const { isNavigating, runNavigation } = useNavigationLock();
  const insets = useSafeAreaInsets();

  const [draft, setDraft] = useState<MemorizationRange>(settings.memorizationRange);
  const [inProgressWarn, setInProgressWarn] = useState(false);
  const [surahPickerOpen, setSurahPickerOpen] = useState(false);

  // When the user returns to this screen from `/settings/donus-modu` (or
  // any other route), refresh the draft so it reflects the *actual*
  // persisted settings. Without this the Dönüş Modu badge lags behind.
  useFocusEffect(
    useCallback(() => {
      setDraft(settings.memorizationRange);
    }, [settings.memorizationRange]),
  );

  const scope = useMemo(
    () => computeScope(draft, settings.revisionCycle),
    [draft, settings.revisionCycle],
  );
  const hasChanged = JSON.stringify(draft) !== JSON.stringify(settings.memorizationRange);
  const currentDonusModu = isDonusModu(draft.kind);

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
            <Ionicons name={opt.icon} size={18} color={active ? colors.textOnPrimary : colors.textPrimary} />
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
        <SettingSection>
          {renderKindGroup(JUZ_KINDS)}
        </SettingSection>

        {/* Dönüş Modu — single row that jumps to the dedicated screen */}
        <SettingSection
          title={t("settings.memorizationRange.ileGitHeader")}
          footer={t("settings.memorizationRange.ileGitFooter")}
        >
          <SettingRow
            testID="open-donus-modu"
            icon="flash"
            iconColor={currentDonusModu ? colors.primary : colors.secondary}
            title={t("settings.memorizationRange.donusModuRowTitle")}
            subtitle={
              currentDonusModu
                ? donusModuLabel(
                    draft.kind,
                    settings.revisionCycle.activeCycle,
                    settings.revisionCycle.activeJuz,
                  ) ?? t("settings.memorizationRange.donusModuNotSelected")
                : t("settings.memorizationRange.donusModuNotSelected")
            }
            showChevron
            disabled={isNavigating}
            onPress={() => runNavigation("donus-modu", () => router.push("/settings/donus-modu" as never))}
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

        {/* ── Live scope summary ── */}
        <View
          style={[
            styles.summary,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
          testID="range-summary"
        >
          <Ionicons
            name={scope.isAll ? "book" : currentDonusModu ? "flash" : "compass"}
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

      <Modal
        transparent
        animationType="fade"
        visible={inProgressWarn}
        onRequestClose={() => setInProgressWarn(false)}
      >
        <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
          <View style={[styles.dialog, { backgroundColor: colors.surface, borderColor: colors.border }]}>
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
