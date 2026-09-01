import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert, Modal, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/src/components/Button";
import { ReminderSection } from "@/src/components/settings/ReminderSection";
import { SettingPillGroup, SettingRow, SettingSection, SettingSwitchRow } from "@/src/components/settings/SettingRow";
import { useTheme } from "@/src/context/ThemeContext";
import { t } from "@/src/i18n";
import { useNavigationLock } from "@/src/hooks/use-navigation-lock";
import { RESPONSIVE_SCREEN_CONTENT, TAB_SCREEN_CONTENT_BOTTOM_PADDING } from "@/src/theme/layout";
import { AppSettings, DarkThemeStyle } from "@/src/types";
import { rangeBadgeLabel } from "@/src/utils/range-badge-label";
import { clearAllProgress } from "@/src/utils/progress";
import { openHifzReviewPage, openHifzSupportUrl } from "@/src/utils/store-review";

type ThemeOption = AppSettings["themeMode"];

export default function SettingsScreen() {
  const { colors, mode, settings, updateSettings, restartWalkthrough } = useTheme();
  const router = useRouter();
  const { isNavigating, runNavigation } = useNavigationLock();
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetDone, setResetDone] = useState(false);
  const showLinkError = () => Alert.alert(t("common.close"), t("settings.linkError"));

  const themeOptions = [
    { key: "system" as ThemeOption, label: t("settings.themeSystem"), icon: "phone-portrait" as const },
    { key: "light" as ThemeOption, label: t("settings.themeLight"), icon: "sunny" as const },
    { key: "dark" as ThemeOption, label: t("settings.themeDark"), icon: "moon" as const },
  ];
  const darkThemeOptions = [
    { key: "hifz-green" as DarkThemeStyle, label: t("settings.darkThemeHifzGreen"), icon: "leaf" as const },
    { key: "obsidian" as DarkThemeStyle, label: t("settings.darkThemeObsidian"), icon: "diamond" as const },
    { key: "midnight" as DarkThemeStyle, label: t("settings.darkThemeMidnight"), icon: "moon" as const },
  ];
  const fontOptions = [
    { key: 0.9, label: t("settings.fontSmall") }, { key: 1, label: t("settings.fontNormal") },
    { key: 1.15, label: t("settings.fontLarge") }, { key: 1.3, label: t("settings.fontXL") },
  ];

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={[styles.safe, { backgroundColor: colors.background }]} testID="settings-screen">
      <ScrollView contentContainerStyle={[styles.scroll, RESPONSIVE_SCREEN_CONTENT]} showsVerticalScrollIndicator={false}>
        <Text style={[styles.eyebrow, { color: colors.secondary }]}>{t("settings.eyebrow")}</Text>
        <Text style={[styles.title, { color: colors.textPrimary }]}>{t("settings.title")}</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{t("settings.subtitle")}</Text>

        <SettingSection title={t("settings.memorizationRange.short")} footer={t("settings.memorizationRange.description")}>
          <SettingRow testID="open-memorization-range" icon="compass" iconColor={colors.secondary} title={t("settings.memorizationRange.title")} subtitle={rangeBadgeLabel(settings.memorizationRange, settings.revisionCycle)} showChevron disabled={isNavigating} onPress={() => runNavigation("memorization-range", () => router.push("/settings/memorization-range" as never))} />
          <SettingSwitchRow divider testID="strict-distractors-switch" icon="options" iconColor={colors.primary} title={t("settings.memorizationRange.strictModeTitle")} subtitle={!settings.strictDistractors ? t("settings.memorizationRange.strictModeOnDesc") : t("settings.memorizationRange.strictModeOffDesc")} value={!settings.strictDistractors} onValueChange={(value) => updateSettings({ strictDistractors: !value })} />
        </SettingSection>

        <SettingSection title={t("settings.themeTitle")}><SettingPillGroup testIDPrefix="theme" value={settings.themeMode} options={themeOptions} onChange={(value) => updateSettings({ themeMode: value })} /></SettingSection>
        {mode === "dark" ? <SettingSection title={t("settings.darkThemeStyleTitle")} footer={t("settings.darkThemeStyleDescription")}><SettingPillGroup testIDPrefix="dark-theme-style" value={settings.darkThemeStyle} options={darkThemeOptions} onChange={(value) => updateSettings({ darkThemeStyle: value })} /></SettingSection> : null}
        <SettingSection title={t("settings.fontTitle")}><SettingPillGroup testIDPrefix="font" value={settings.fontScale} options={fontOptions} compareEpsilon={0.05} onChange={(value) => updateSettings({ fontScale: value })} /></SettingSection>

        <SettingSection title={t("settings.reminder.sectionTitle")}><ReminderSection enabled={settings.reminder.enabled} weekdays={settings.reminder.weekdays} hour={settings.reminder.hour} minute={settings.reminder.minute} onChange={(patch) => updateSettings({ reminder: { ...settings.reminder, ...patch } })} /></SettingSection>

        <SettingSection title={t("settings.appTitle")}>
          <SettingRow icon="school-outline" iconColor={colors.secondaryAccent} title={t("settings.walkthroughTitle")} subtitle={t("settings.walkthroughSubtitle")} showChevron onPress={() => { void restartWalkthrough(); router.replace("/" as never); }} />
          <SettingRow divider icon="star-outline" iconColor={colors.warning} title={t("settings.reviewTitle")} subtitle={t("settings.reviewSubtitle")} showChevron onPress={() => void openHifzReviewPage().catch(showLinkError)} />
        </SettingSection>
        <SettingSection title={t("settings.supportTitle")}>
          <SettingRow icon="globe-outline" iconColor={colors.secondaryAccent} title={t("settings.websiteTitle")} subtitle="gulstudios.dev" showChevron onPress={() => void openHifzSupportUrl("https://gulstudios.dev").catch(showLinkError)} />
          <SettingRow divider icon="mail-outline" iconColor={colors.primary} title={t("settings.emailTitle")} subtitle="gulstudiosapps@gmail.com" showChevron onPress={() => void openHifzSupportUrl("mailto:gulstudiosapps@gmail.com").catch(showLinkError)} />
        </SettingSection>
        <SettingSection title={t("settings.resetTitle")} footer={t("settings.resetDesc")}><SettingRow testID="reset-progress-btn" icon="trash" iconColor={colors.error} title={t("settings.resetBtn")} onPress={() => setConfirmReset(true)} showChevron /></SettingSection>
      </ScrollView>
      <Modal visible={confirmReset} transparent animationType="fade" onRequestClose={() => setConfirmReset(false)}>
        <View style={[styles.modalOverlay, { backgroundColor: colors.overlay }]}><View style={[styles.modalCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={[styles.modalIcon, { backgroundColor: colors.error + "1F" }]}><Ionicons name="warning" size={26} color={colors.error} /></View>
          <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>{resetDone ? t("settings.resetDoneTitle") : t("settings.resetConfirmTitle")}</Text>
          <Text style={[styles.modalText, { color: colors.textSecondary }]}>{resetDone ? t("settings.resetDoneText") : t("settings.resetConfirmText")}</Text>
          {resetDone ? <Button testID="reset-close-btn" title={t("common.ok")} fullWidth onPress={() => { setConfirmReset(false); setResetDone(false); }} style={{ marginTop: 14 }} /> : <View style={styles.modalActions}><Button testID="reset-cancel-btn" title={t("common.cancel")} variant="secondary" onPress={() => setConfirmReset(false)} fullWidth /><View style={{ height: 8 }} /><Button testID="reset-confirm-btn" title={t("settings.resetConfirmBtn")} onPress={async () => { await clearAllProgress(); setResetDone(true); }} fullWidth /></View>}
        </View></View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 }, scroll: { padding: 20, paddingBottom: TAB_SCREEN_CONTENT_BOTTOM_PADDING },
  eyebrow: { fontSize: 11, fontWeight: "700", letterSpacing: 1.5, textTransform: "uppercase" },
  title: { fontSize: 26, fontWeight: "700", marginTop: 4, letterSpacing: -0.5 },
  subtitle: { fontSize: 13, marginTop: 2, marginBottom: 18 },
  modalOverlay: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  modalCard: { width: "100%", maxWidth: 360, borderRadius: 20, padding: 22, borderWidth: 1, alignItems: "center" },
  modalIcon: { width: 56, height: 56, borderRadius: 16, alignItems: "center", justifyContent: "center", marginBottom: 14 },
  modalTitle: { fontSize: 19, fontWeight: "700", marginBottom: 6 }, modalText: { fontSize: 13, textAlign: "center", lineHeight: 19 }, modalActions: { width: "100%", marginTop: 16 },
});
