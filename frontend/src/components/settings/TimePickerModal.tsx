import { useEffect, useMemo, useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { useTheme } from "@/src/context/ThemeContext";
import { t } from "@/src/i18n";

type TimePart = "hour" | "minute";

interface Props {
  visible: boolean;
  hour: number;
  minute: number;
  onCancel: () => void;
  onSave: (time: { hour: number; minute: number }) => void;
}

function pad(value: number) {
  return value.toString().padStart(2, "0");
}

/** A theme-aware 24-hour picker that avoids Android's legacy analog clock. */
export function TimePickerModal({ visible, hour, minute, onCancel, onSave }: Props) {
  const { colors } = useTheme();
  const [draftHour, setDraftHour] = useState(hour);
  const [draftMinute, setDraftMinute] = useState(minute);
  const [activePart, setActivePart] = useState<TimePart>("hour");

  useEffect(() => {
    if (!visible) return;
    setDraftHour(hour);
    setDraftMinute(minute);
    setActivePart("hour");
  }, [visible, hour, minute]);

  const values = useMemo(
    () => Array.from({ length: activePart === "hour" ? 24 : 60 }, (_, index) => index),
    [activePart],
  );
  const selectedValue = activePart === "hour" ? draftHour : draftMinute;

  const chooseValue = (value: number) => {
    if (activePart === "hour") {
      setDraftHour(value);
      setActivePart("minute");
      return;
    }
    setDraftMinute(value);
  };

  return (
    <Modal visible={visible} transparent animationType="fade" presentationStyle="overFullScreen" onRequestClose={onCancel}>
      <View style={[styles.backdrop, { backgroundColor: colors.overlay }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onCancel} accessibilityLabel={t("common.close")} />
        <View style={[styles.sheet, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>{t("settings.reminder.timeModalTitle")}</Text>

          <View style={styles.displayRow}>
            {(["hour", "minute"] as const).map((part, index) => {
              const selected = activePart === part;
              const value = part === "hour" ? draftHour : draftMinute;
              return (
                <View key={part} style={styles.displayPartWrap}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    onPress={() => setActivePart(part)}
                    style={[styles.displayPart, { backgroundColor: selected ? colors.primaryMuted : colors.cardSoft, borderColor: selected ? colors.primary : colors.border }]}
                  >
                    <Text style={[styles.displayValue, { color: colors.textPrimary }]}>{pad(value)}</Text>
                    <Text style={[styles.displayLabel, { color: selected ? colors.primary : colors.textSecondary }]}>
                      {part === "hour" ? t("settings.reminder.hourLabel") : t("settings.reminder.minuteLabel")}
                    </Text>
                  </Pressable>
                  {index === 0 ? <Text style={[styles.colon, { color: colors.textMuted }]}>:</Text> : null}
                </View>
              );
            })}
          </View>

          <View style={[styles.selectionHeader, { borderTopColor: colors.borderSoft }]}>
            <Text style={[styles.selectionLabel, { color: colors.textSecondary }]}>
              {activePart === "hour" ? t("settings.reminder.selectHour") : t("settings.reminder.selectMinute")}
            </Text>
          </View>
          <ScrollView style={styles.valueScroll} contentContainerStyle={styles.valueGrid} showsVerticalScrollIndicator={false}>
            {values.map((value) => {
              const selected = value === selectedValue;
              return (
                <Pressable
                  key={value}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => chooseValue(value)}
                  style={[styles.valueButton, { backgroundColor: selected ? colors.primary : colors.card, borderColor: selected ? colors.primary : colors.borderSoft }]}
                >
                  <Text style={{ color: selected ? colors.textOnPrimary : colors.textPrimary, fontSize: 15, fontWeight: "700" }}>{pad(value)}</Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <View style={styles.actions}>
            <Pressable onPress={onCancel} style={[styles.actionButton, { borderColor: colors.border }]}>
              <Text style={[styles.actionText, { color: colors.textSecondary }]}>{t("settings.reminder.timeModalCancel")}</Text>
            </Pressable>
            <Pressable onPress={() => onSave({ hour: draftHour, minute: draftMinute })} style={[styles.actionButton, { backgroundColor: colors.primary, borderColor: colors.primary }]}>
              <Text style={[styles.actionText, { color: colors.textOnPrimary }]}>{t("common.save")}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: "center", padding: 20 },
  sheet: { maxHeight: "82%", borderWidth: 1, borderRadius: 24, padding: 20, overflow: "hidden" },
  title: { fontSize: 20, fontWeight: "800", textAlign: "center" },
  displayRow: { flexDirection: "row", justifyContent: "center", alignItems: "center", marginTop: 20 },
  displayPartWrap: { flexDirection: "row", alignItems: "center" },
  displayPart: { width: 104, minHeight: 92, borderRadius: 18, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  displayValue: { fontSize: 36, fontWeight: "800", fontVariant: ["tabular-nums"] },
  displayLabel: { marginTop: 3, fontSize: 11, fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.7 },
  colon: { width: 30, textAlign: "center", fontSize: 30, fontWeight: "800" },
  selectionHeader: { marginTop: 20, borderTopWidth: 1, paddingTop: 14 },
  selectionLabel: { textAlign: "center", fontSize: 12, fontWeight: "700", letterSpacing: 0.5, textTransform: "uppercase" },
  valueScroll: { maxHeight: 246, marginTop: 10 },
  valueGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8, justifyContent: "center", paddingBottom: 2 },
  valueButton: { width: "14.2%", aspectRatio: 1, borderRadius: 12, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  actions: { flexDirection: "row", gap: 10, marginTop: 20 },
  actionButton: { flex: 1, minHeight: 46, borderRadius: 13, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  actionText: { fontSize: 14, fontWeight: "800" },
});
