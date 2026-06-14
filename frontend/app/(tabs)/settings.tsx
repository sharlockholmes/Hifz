import Ionicons from "@expo/vector-icons/Ionicons";
import { useState } from "react";
import { Modal, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { useTheme } from "@/src/context/ThemeContext";
import { AppSettings, Difficulty } from "@/src/types";
import { clearAllProgress } from "@/src/utils/progress";

type ThemeOption = AppSettings["themeMode"];

const THEME_OPTIONS: { key: ThemeOption; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: "system", label: "Sistem", icon: "phone-portrait" },
  { key: "light", label: "Açık", icon: "sunny" },
  { key: "dark", label: "Koyu", icon: "moon" },
];

const DIFFICULTY_OPTIONS: { key: Difficulty; label: string }[] = [
  { key: "easy", label: "Kolay" },
  { key: "medium", label: "Orta" },
  { key: "hard", label: "Zor" },
];

const FONT_OPTIONS: { key: number; label: string }[] = [
  { key: 0.9, label: "Küçük" },
  { key: 1.0, label: "Normal" },
  { key: 1.15, label: "Büyük" },
  { key: 1.3, label: "Çok Büyük" },
];

export default function SettingsScreen() {
  const { colors, settings, updateSettings } = useTheme();
  const insets = useSafeAreaInsets();
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetDone, setResetDone] = useState(false);

  return (
    <SafeAreaView
      edges={["top"]}
      style={[styles.safe, { backgroundColor: colors.background }]}
      testID="settings-screen"
    >
      <ScrollView contentContainerStyle={[styles.scroll, { paddingBottom: 28 + insets.bottom + 60 }]} showsVerticalScrollIndicator={false}>
        <Text style={[styles.eyebrow, { color: colors.secondary }]}>TERCİHLER</Text>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Ayarlar</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Uygulamayı kendi tarzına göre kişiselleştir.
        </Text>

        {/* Theme */}
        <Card style={{ marginBottom: 14 }}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Tema</Text>
          <View style={styles.optionRow}>
            {THEME_OPTIONS.map((opt) => {
              const active = settings.themeMode === opt.key;
              return (
                <TouchableOpacity
                  key={opt.key}
                  testID={`theme-${opt.key}`}
                  onPress={() => updateSettings({ themeMode: opt.key })}
                  style={[
                    styles.optionPill,
                    {
                      backgroundColor: active ? colors.primary : colors.surfaceSecondary,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Ionicons
                    name={opt.icon}
                    size={16}
                    color={active ? "#fff" : colors.textPrimary}
                  />
                  <Text
                    style={[
                      styles.optionText,
                      { color: active ? "#fff" : colors.textPrimary },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Card>

        {/* Difficulty */}
        <Card style={{ marginBottom: 14 }}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Zorluk Seviyesi</Text>
          <View style={styles.optionRow}>
            {DIFFICULTY_OPTIONS.map((opt) => {
              const active = settings.difficulty === opt.key;
              return (
                <TouchableOpacity
                  key={opt.key}
                  testID={`difficulty-${opt.key}`}
                  onPress={() => updateSettings({ difficulty: opt.key })}
                  style={[
                    styles.optionPill,
                    {
                      backgroundColor: active ? colors.secondary : colors.surfaceSecondary,
                      borderColor: active ? colors.secondary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.optionText,
                      { color: active ? "#fff" : colors.textPrimary },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Card>

        {/* Font Size */}
        <Card style={{ marginBottom: 14 }}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Yazı Boyutu</Text>
          <View style={styles.optionRow}>
            {FONT_OPTIONS.map((opt) => {
              const active = Math.abs(settings.fontScale - opt.key) < 0.05;
              return (
                <TouchableOpacity
                  key={opt.key}
                  testID={`font-${opt.label}`}
                  onPress={() => updateSettings({ fontScale: opt.key })}
                  style={[
                    styles.optionPill,
                    {
                      backgroundColor: active ? colors.primary : colors.surfaceSecondary,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.optionText,
                      { color: active ? "#fff" : colors.textPrimary, fontSize: 13 * opt.key },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Card>

        {/* Sound */}
        <Card style={{ marginBottom: 14 }}>
          <View style={styles.rowSpread}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Ses Efektleri</Text>
              <Text style={[styles.hint, { color: colors.textSecondary }]}>
                Doğru/yanlış cevaplarda haptic ve ses bildirimi.
              </Text>
            </View>
            <Switch
              testID="sound-switch"
              value={settings.soundEnabled}
              onValueChange={(v) => updateSettings({ soundEnabled: v })}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#fff"
            />
          </View>
        </Card>

        {/* Reset */}
        <Card style={{ marginBottom: 14 }}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Veri Yönetimi</Text>
          <Text style={[styles.hint, { color: colors.textSecondary, marginBottom: 12 }]}>
            Tüm istatistikler, hata defteri ve oturum geçmişin silinir. Geri alınamaz.
          </Text>
          <Button
            testID="reset-progress-btn"
            title="Tüm İlerlemeyi Sıfırla"
            variant="secondary"
            icon={<Ionicons name="trash" size={18} color={colors.secondary} />}
            onPress={() => setConfirmReset(true)}
            fullWidth
          />
        </Card>

        <Card>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Hakkında</Text>
          <Text style={[styles.hint, { color: colors.textSecondary, marginTop: 6 }]}>
            Hafızlık Sınav Hazırlık · v1.0.0
          </Text>
          <Text style={[styles.hint, { color: colors.textSecondary, marginTop: 4 }]}>
            Cüz 30 (Amme) örnek veritabanı ile geliştirilmiştir. İleride tüm Kuran veritabanına genişletilebilir.
          </Text>
        </Card>

        <View style={{ height: 30 }} />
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
              {resetDone ? "Sıfırlandı" : "Emin misin?"}
            </Text>
            <Text style={[styles.modalText, { color: colors.textSecondary }]}>
              {resetDone
                ? "Tüm ilerleme verilerin başarıyla silindi."
                : "Tüm istatistikler, oturumlar ve hata defterin kalıcı olarak silinecek."}
            </Text>
            {resetDone ? (
              <Button
                testID="reset-close-btn"
                title="Tamam"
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
                  title="Vazgeç"
                  variant="secondary"
                  onPress={() => setConfirmReset(false)}
                  fullWidth
                />
                <View style={{ height: 8 }} />
                <Button
                  testID="reset-confirm-btn"
                  title="Evet, Sıfırla"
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
  scroll: { padding: 20, paddingBottom: 28 },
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
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 12,
  },
  optionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  optionPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    minHeight: 38,
  },
  optionText: {
    fontWeight: "600",
    fontSize: 13,
  },
  rowSpread: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  hint: {
    fontSize: 12,
    lineHeight: 17,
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
