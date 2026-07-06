/**
 * Memorization Range picker screen.
 *
 * Route: `/settings/memorization-range`
 *
 * Lets the user pick from six preset modes (all / current juz / last 5 or
 * 10 pages / custom pages / custom juz). When the user confirms and an
 * in-progress quiz exists we ask before wiping it — a range change would
 * otherwise leave the resumed session containing out-of-scope questions.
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
import { useTheme } from "@/src/context/ThemeContext";
import { MAX_PAGE, TOTAL_JUZS } from "@/src/data/ayahs";
import { t } from "@/src/i18n";
import { MemorizationRange, MemorizationRangeKind } from "@/src/types";
import { computeScope } from "@/src/utils/memorization-range";
import { clearInProgress, loadInProgress } from "@/src/utils/progress";

const KIND_OPTIONS: {
  kind: MemorizationRangeKind;
  titleKey: string;
  descKey: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { kind: "all", titleKey: "settings.memorizationRange.kindAll", descKey: "settings.memorizationRange.kindAllDesc", icon: "book" },
  { kind: "current_juz", titleKey: "settings.memorizationRange.kindCurrentJuz", descKey: "settings.memorizationRange.kindCurrentJuzDesc", icon: "library" },
  { kind: "last_5_pages", titleKey: "settings.memorizationRange.kindLast5", descKey: "settings.memorizationRange.kindLast5Desc", icon: "bookmark" },
  { kind: "last_10_pages", titleKey: "settings.memorizationRange.kindLast10", descKey: "settings.memorizationRange.kindLast10Desc", icon: "bookmarks" },
  { kind: "custom_pages", titleKey: "settings.memorizationRange.kindCustomPages", descKey: "settings.memorizationRange.kindCustomPagesDesc", icon: "document-text" },
  { kind: "custom_juz", titleKey: "settings.memorizationRange.kindCustomJuz", descKey: "settings.memorizationRange.kindCustomJuzDesc", icon: "layers" },
];

// Minimum ayah count considered "healthy" for a quiz session. If the
// computed scope has fewer than this many ayahs we surface a warning
// (never block — hifz students should be allowed tight scopes).
const SCOPE_SIZE_WARN_THRESHOLD = 8;

export default function MemorizationRangeScreen() {
  const { colors, settings, updateSettings } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // Local draft. We only persist when the user taps "Apply" so partial
  // edits don't affect quizzes mid-configuration.
  const [draft, setDraft] = useState<MemorizationRange>(settings.memorizationRange);
  const [inProgressWarn, setInProgressWarn] = useState(false);

  const scope = useMemo(() => computeScope(draft), [draft]);
  const tooSmall = scope.ayahs.length < SCOPE_SIZE_WARN_THRESHOLD && !scope.isAll;
  const hasChanged = JSON.stringify(draft) !== JSON.stringify(settings.memorizationRange);

  const setKind = (kind: MemorizationRangeKind) => setDraft((d) => ({ ...d, kind }));
  const patch = (p: Partial<MemorizationRange>) => setDraft((d) => ({ ...d, ...p }));

  const apply = async () => {
    // If there is an unfinished quiz, ask before invalidating it.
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

        {/* ── Kind picker ── */}
        <SettingSection title={t("settings.memorizationRange.kindLabel")}>
          {KIND_OPTIONS.map((opt, i) => {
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
                    {
                      backgroundColor: active ? colors.primary : colors.surfaceSecondary,
                    },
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
          })}
        </SettingSection>

        {/* ── Kind-specific inputs ── */}
        {draft.kind === "current_juz" ? (
          <SettingSection
            title={t("settings.memorizationRange.currentJuzLabel")}
            footer={t("settings.memorizationRange.currentJuzHelp")}
          >
            <View style={styles.padded}>
              <NumberStepper
                testID="range-current-juz"
                value={draft.currentJuz ?? 30}
                min={1}
                max={TOTAL_JUZS}
                suffix={t("common.juz")}
                onChange={(v) => patch({ currentJuz: v })}
              />
            </View>
          </SettingSection>
        ) : null}

        {(draft.kind === "last_5_pages" || draft.kind === "last_10_pages") ? (
          <SettingSection
            title={t("settings.memorizationRange.currentPageLabel")}
            footer={t("settings.memorizationRange.pickerHint")}
          >
            <View style={styles.padded}>
              <NumberStepper
                testID="range-current-page"
                value={draft.currentPage ?? MAX_PAGE}
                min={1}
                max={MAX_PAGE}
                suffix={t("common.page")}
                onChange={(v) => patch({ currentPage: v })}
              />
            </View>
          </SettingSection>
        ) : null}

        {draft.kind === "custom_pages" ? (
          <SettingSection title={t("settings.memorizationRange.pageRangeLabel")}>
            <View style={[styles.padded, { gap: 14 }]}>
              <NumberStepper
                testID="range-page-start"
                label={t("settings.memorizationRange.pageStartLabel")}
                value={draft.pageStart ?? 1}
                min={1}
                max={MAX_PAGE}
                suffix={t("common.page")}
                onChange={(v) => patch({ pageStart: v })}
              />
              <NumberStepper
                testID="range-page-end"
                label={t("settings.memorizationRange.pageEndLabel")}
                value={draft.pageEnd ?? MAX_PAGE}
                min={1}
                max={MAX_PAGE}
                suffix={t("common.page")}
                onChange={(v) => patch({ pageEnd: v })}
              />
            </View>
          </SettingSection>
        ) : null}

        {draft.kind === "custom_juz" ? (
          <SettingSection title={t("settings.memorizationRange.juzRangeLabel")}>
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

        {/* ── Live scope summary ── */}
        <View
          style={[
            styles.summary,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
          testID="range-summary"
        >
          <Ionicons
            name={scope.isAll ? "book" : "compass"}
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

      {/* In-progress warning modal */}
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
                testID="range-in-progress-cancel"
                title={t("settings.memorizationRange.inProgressCancel")}
                variant="secondary"
                fullWidth
                onPress={() => setInProgressWarn(false)}
              />
              <View style={{ height: 8 }} />
              <Button
                testID="range-in-progress-confirm"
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
  intro: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 18,
    marginTop: -4,
  },
  kindRow: {
    minHeight: 66,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 12,
  },
  kindIcon: {
    width: 36,
    height: 36,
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
