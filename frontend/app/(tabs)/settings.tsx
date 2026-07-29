import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Modal, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";

import { Button } from "@/src/components/Button";
import {
  SettingPillGroup,
  SettingRow,
  SettingSection,
  SettingSwitchRow,
} from "@/src/components/settings/SettingRow";
import { useTheme } from "@/src/context/ThemeContext";
import { t } from "@/src/i18n";
import { AppSettings } from "@/src/types";
import { rangeBadgeLabel } from "@/src/utils/memorization-range";
import { clearAllProgress } from "@/src/utils/progress";
import { ReminderSection } from "@/src/components/settings/ReminderSection";

type ThemeOption = AppSettings["themeMode"];

export default function SettingsScreen() {
  const { colors, settings, updateSettings } = useTheme();
  const router = useRouter();
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetDone, setResetDone] = useState(false);
  const tabBarHeight = useBottomTabBarHeight();

  const themeOptions = [
    { key: "system" as ThemeOption, label: t("settings.themeSystem"), icon: "phone-portrait" as const },
    { key: "light" as ThemeOption, label: t("settings.themeLight"), icon: "sunny" as const },
    { key: "dark" as ThemeOption, label: t("settings.themeDark"), icon: "moon" as const },
  ];

  const fontOptions = [
    { key: 0.9, label: t("settings.fontSmall") },
    { key: 1.0, label: t("settings.fontNormal") },
    { key: 1.15, label: t("settings.fontLarge") },
    { key: 1.3, label: t("settings.fontXL") },
  ];

  return (
    <SafeAreaView
      edges={["top"]}
      style={[styles.safe, { backgroundColor: colors.background }]}
      testID="settings-screen"
    >
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          // Content must clear the Tabs.Screen bottom bar. `useBottomTabBarHeight`
          // returns 60 + insets.bottom on iOS (~85 px on notched devices) and
          // a similar figure on Android, so this padding is device-safe.
          { paddingBottom: tabBarHeight + 24 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.eyebrow, { color: colors.secondary }]}>{t("settings.eyebrow")}</Text>
        <Text style={[styles.title, { color: colors.textPrimary }]}>{t("settings.title")}</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          {t("settings.subtitle")}
        </Text>

        {/* Memorization Range — headline feature */}
        <SettingSection
          title={t("settings.memorizationRange.short")}
          footer={t("settings.memorizationRange.description")}
        >
          <SettingRow
            testID="open-memorization-range"
            icon="compass"
            iconColor={colors.secondary}
            title={t("settings.memorizationRange.title")}
            subtitle={rangeBadgeLabel(settings.memorizationRange, settings.revisionCycle)}
            showChevron
            onPress={() => router.push("/settings/memorization-range" as never)}
          />
          <SettingSwitchRow
            divider
            testID="strict-distractors-switch"
            icon="options"
            iconColor={colors.primary}
            title={t("settings.memorizationRange.strictModeTitle")}
            subtitle={
              !settings.strictDistractors
                ? t("settings.memorizationRange.strictModeOnDesc")
                : t("settings.memorizationRange.strictModeOffDesc")
            }
            // Semantic inversion: switch ON = "wider question source"
            // (i.e. distractors from the whole Quran allowed).
            value={!settings.strictDistractors}
            onValueChange={(v) => updateSettings({ strictDistractors: !v })}
          />
        </SettingSection>

        {/* Theme */}
        <SettingSection title={t("settings.themeTitle")}>
          <SettingPillGroup
            testIDPrefix="theme"
            value={settings.themeMode}
            options={themeOptions}
            onChange={(v) => updateSettings({ themeMode: v })}
          />
        </SettingSection>

        {/* Difficulty setting removed — was never actually applied to
            question generation (dead code). All questions are of uniform
            challenge; per-mode difficulty may return in a future release
            when tied to real distractor-selection heuristics. */}

        {/* Font size */}
        <SettingSection title={t("settings.fontTitle")}>
          <SettingPillGroup
            testIDPrefix="font"
            value={settings.fontScale}
            options={fontOptions}
            compareEpsilon={0.05}
            onChange={(v) => updateSettings({ fontScale: v })}
          />
        </SettingSection>

        {/* Hafızlığı Hatırlat — local notifications */}
        <SettingSection title={t("settings.reminder.sectionTitle")}>
          <ReminderSection
            enabled={settings.reminder.enabled}
            weekdays={settings.reminder.weekdays}
            hour={settings.reminder.hour}
            minute={settings.reminder.minute}
            onChange={(patch) =>
              updateSettings({ reminder: { ...settings.reminder, ...patch } })
            }
          />
        </SettingSection>

        {/* Reset */}
        <SettingSection title={t("settings.resetTitle")} footer={t("settings.resetDesc")}>
          <SettingRow
            testID="reset-progress-btn"
            icon="trash"
            iconColor={colors.error}
            title={t("settings.resetBtn")}
            onPress={() => setConfirmReset(true)}
            showChevron
          />
        </SettingSection>

        {/* About */}
        <SettingSection title={t("settings.aboutTitle")}>
          <View style={styles.aboutBody}>
            <Text style={[styles.aboutText, { color: colors.textPrimary }]}>
              {t("settings.aboutVersion")}
            </Text>
            <Text style={[styles.aboutText, { color: colors.textSecondary, marginTop: 4 }]}>
              {t("settings.aboutDesc")}
            </Text>
          </View>
        </SettingSection>
      </ScrollView>

      {/* Reset confirmation modal */}
      <Modal
        visible={confirmReset}
        transparent
        animationType="fade"
        onRequestClose={() => setConfirmReset(false)}
      >
        <View style={[styles.modalOverlay, { backgroundColor: colors.overlay }]}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View
              style={[
                styles.modalIcon,
                { backgroundColor: colors.error + "1F" },
              ]}
            >
              <Ionicons name="warning" size={26} color={colors.error} />
            </View>
            <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
              {resetDone ? t("settings.resetDoneTitle") : t("settings.resetConfirmTitle")}
            </Text>
            <Text style={[styles.modalText, { color: colors.textSecondary }]}>
              {resetDone ? t("settings.resetDoneText") : t("settings.resetConfirmText")}
            </Text>
            {resetDone ? (
              <Button
                testID="reset-close-btn"
                title={t("common.ok")}
                fullWidth
                onPress={() => {
                  setConfirmReset(false);
                  setResetDone(false);
                }}
                style={{ marginTop: 14 }}
              />
            ) : (
              <View style={styles.modalActions}>
                <Button
                  testID="reset-cancel-btn"
                  title={t("common.cancel")}
                  variant="secondary"
                  onPress={() => setConfirmReset(false)}
                  fullWidth
                />
                <View style={{ height: 8 }} />
                <Button
                  testID="reset-confirm-btn"
                  title={t("settings.resetConfirmBtn")}
                  onPress={async () => {
                    await clearAllProgress();
                    setResetDone(true);
                  }}
                  fullWidth
                />
              </View>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 20 },
  eyebrow: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    marginTop: 4,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
    marginTop: 2,
    marginBottom: 18,
  },
  aboutBody: {
    padding: 14,
  },
  aboutText: {
    fontSize: 13,
    lineHeight: 18,
  },
  modalOverlay: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  modalCard: {
    width: "100%",
    maxWidth: 360,
    borderRadius: 20,
    padding: 22,
    borderWidth: 1,
    alignItems: "center",
  },
  modalIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 19,
    fontWeight: "700",
    marginBottom: 6,
  },
  modalText: {
    fontSize: 13,
    textAlign: "center",
    lineHeight: 19,
  },
  modalActions: {
    width: "100%",
    marginTop: 16,
  },
});
