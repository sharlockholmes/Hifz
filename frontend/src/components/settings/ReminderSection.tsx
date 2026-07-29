import Ionicons from "@expo/vector-icons/Ionicons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useEffect, useState } from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { useTheme } from "@/src/context/ThemeContext";
import { t } from "@/src/i18n";
import {
  applyReminderSettings,
  cancelAllReminders,
  countScheduledReminders,
  getReminderPermission,
  openSystemSettings,
  PermissionOutcome,
  REMINDER_MESSAGES,
  requestReminderPermission,
  Weekday,
} from "@/src/notifications/reminders";

interface Props {
  enabled: boolean;
  weekdays: number[];
  hour: number;
  minute: number;
  onChange: (patch: Partial<{ enabled: boolean; weekdays: number[]; hour: number; minute: number }>) => void;
}

const DAY_ORDER: Weekday[] = [1, 2, 3, 4, 5, 6, 7];
const DAY_KEYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;

function pad(n: number) {
  return n.toString().padStart(2, "0");
}

export function ReminderSection({ enabled, weekdays, hour, minute, onChange }: Props) {
  const { colors } = useTheme();
  const [perm, setPerm] = useState<PermissionOutcome | null>(null);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [scheduledCount, setScheduledCount] = useState(0);
  const [didAttemptEnable, setDidAttemptEnable] = useState(false);
  const [previewIdx] = useState(() => Math.floor(Math.random() * REMINDER_MESSAGES.length));

  useEffect(() => {
    getReminderPermission().then(setPerm);
    countScheduledReminders().then(setScheduledCount);
  }, []);

  // Reschedule on any settings change (permission granted + enabled)
  useEffect(() => {
    (async () => {
      if (!enabled) {
        await cancelAllReminders();
        setScheduledCount(0);
        return;
      }
      if (perm?.status !== "granted") return;
      const count = await applyReminderSettings({
        enabled,
        weekdays: weekdays as Weekday[],
        hour,
        minute,
      });
      setScheduledCount(count);
    })();
  }, [enabled, weekdays.join(","), hour, minute, perm?.status]); // eslint-disable-line react-hooks/exhaustive-deps

  const isEveryDay = weekdays.length === 7;
  const canRequest = perm?.status !== "granted" && perm?.canAskAgain !== false;
  const permissionBlocked = perm?.status !== "granted" && perm?.canAskAgain === false;

  const toggleDay = (day: Weekday) => {
    const has = weekdays.includes(day);
    const next = has ? weekdays.filter((d) => d !== day) : [...weekdays, day].sort();
    onChange({ weekdays: next });
  };

  const setEveryDay = () => onChange({ weekdays: [1, 2, 3, 4, 5, 6, 7] });

  const onMasterToggle = async (v: boolean) => {
    if (v && perm?.status !== "granted") {
      setDidAttemptEnable(true);
      const result = await requestReminderPermission();
      setPerm(result);
      if (result.status !== "granted") {
        // permission denied — don't turn on the toggle, but leave the
        // banner visible so the user knows what's blocking.
        return;
      }
    }
    if (!v) setDidAttemptEnable(false);
    onChange({ enabled: v });
  };

  return (
    <View
      style={[
        styles.section,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
      ]}
    >
      {/* Master toggle row */}
      <View style={styles.rowTop}>
        <View style={[styles.iconTile, { backgroundColor: colors.primaryMuted }]}>
          <Ionicons name="notifications" size={20} color={colors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>
            {t("settings.reminder.title")}
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            {t("settings.reminder.subtitle")}
          </Text>
        </View>
        <Switch
          testID="reminder-master-toggle"
          value={enabled && perm?.status === "granted"}
          onValueChange={onMasterToggle}
          thumbColor={enabled ? colors.primary : "#f4f4f4"}
          trackColor={{ false: colors.border, true: colors.primaryMuted }}
        />
      </View>

      {/* Permission banner (only when needed) */}
      {(enabled || didAttemptEnable) && perm?.status !== "granted" ? (
        <View
          style={[
            styles.permBanner,
            {
              backgroundColor: colors.secondaryMuted,
              borderColor: colors.secondary,
            },
          ]}
        >
          <Ionicons name="alert-circle" size={18} color={colors.secondary} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.permTitle, { color: colors.secondary }]}>
              {t("settings.reminder.permissionTitle")}
            </Text>
            <Text style={[styles.permText, { color: colors.textSecondary }]}>
              {permissionBlocked
                ? t("settings.reminder.permissionBlockedText")
                : t("settings.reminder.permissionText")}
            </Text>
          </View>
          <TouchableOpacity
            testID="reminder-perm-cta"
            onPress={async () => {
              if (permissionBlocked) return openSystemSettings();
              if (canRequest) {
                const result = await requestReminderPermission();
                setPerm(result);
              }
            }}
            style={[styles.permBtn, { backgroundColor: colors.secondary }]}
          >
            <Text style={{ color: "#241800", fontWeight: "700", fontSize: 12 }}>
              {permissionBlocked
                ? t("settings.reminder.permissionSettingsCta")
                : t("settings.reminder.permissionCta")}
            </Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {/* Day picker + time picker — only when enabled */}
      {enabled && perm?.status === "granted" ? (
        <View style={styles.body}>
          {/* Days */}
          <Text style={[styles.blockLabel, { color: colors.textSecondary }]}>
            {t("settings.reminder.daysTitle")}
          </Text>
          <View style={styles.daysRow}>
            <Pressable
              testID="reminder-day-all"
              onPress={setEveryDay}
              style={[
                styles.dayChip,
                {
                  backgroundColor: isEveryDay ? colors.primary : colors.surfaceSecondary,
                  borderColor: isEveryDay ? colors.primary : colors.border,
                },
              ]}
            >
              <Text
                style={{
                  color: isEveryDay ? colors.textOnPrimary : colors.textPrimary,
                  fontWeight: "600",
                  fontSize: 12,
                }}
              >
                {t("settings.reminder.everyDay")}
              </Text>
            </Pressable>
            {DAY_ORDER.map((day, i) => {
              const active = weekdays.includes(day);
              return (
                <Pressable
                  key={day}
                  testID={`reminder-day-${DAY_KEYS[i]}`}
                  onPress={() => toggleDay(day)}
                  style={[
                    styles.dayPill,
                    {
                      backgroundColor: active ? colors.primary : colors.surfaceSecondary,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: active ? colors.textOnPrimary : colors.textPrimary,
                      fontWeight: "600",
                      fontSize: 12,
                    }}
                  >
                    {t(`settings.reminder.dayShort.${DAY_KEYS[i]}`)}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Time */}
          <Text style={[styles.blockLabel, { color: colors.textSecondary, marginTop: 16 }]}>
            {t("settings.reminder.timeTitle")}
          </Text>
          <TouchableOpacity
            testID="reminder-time-btn"
            onPress={() => setShowTimePicker(true)}
            style={[
              styles.timeBtn,
              {
                backgroundColor: colors.surfaceElevated,
                borderColor: colors.borderStrong,
              },
            ]}
          >
            <Ionicons name="time-outline" size={20} color={colors.primary} />
            <Text style={[styles.timeText, { color: colors.textPrimary }]}>
              {pad(hour)}:{pad(minute)}
            </Text>
            <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
          </TouchableOpacity>
          {showTimePicker ? (
            <DateTimePicker
              testID="reminder-time-picker"
              value={buildDate(hour, minute)}
              mode="time"
              is24Hour
              display={Platform.OS === "ios" ? "spinner" : "default"}
              onChange={(event, date) => {
                if (Platform.OS !== "ios") setShowTimePicker(false);
                if (event.type === "dismissed" || !date) return;
                onChange({ hour: date.getHours(), minute: date.getMinutes() });
              }}
            />
          ) : null}
          {Platform.OS === "ios" && showTimePicker ? (
            <TouchableOpacity
              onPress={() => setShowTimePicker(false)}
              style={[styles.iosDoneBtn, { backgroundColor: colors.primary }]}
            >
              <Text style={{ color: colors.textOnPrimary, fontWeight: "700" }}>
                Tamam
              </Text>
            </TouchableOpacity>
          ) : null}

          {/* Preview */}
          <View
            style={[
              styles.preview,
              {
                backgroundColor: colors.primaryMuted,
                borderColor: colors.primary + "55",
              },
            ]}
          >
            <View style={styles.previewHead}>
              <Ionicons name="sparkles" size={14} color={colors.primary} />
              <Text
                style={{
                  color: colors.primary,
                  fontSize: 11,
                  fontWeight: "700",
                  letterSpacing: 0.6,
                  textTransform: "uppercase",
                }}
              >
                {t("settings.reminder.previewTitle")}
              </Text>
            </View>
            <Text style={[styles.previewMsg, { color: colors.textPrimary }]}>
              {"\u201C" + REMINDER_MESSAGES[previewIdx] + "\u201D"}
            </Text>
            <Text style={[styles.previewNote, { color: colors.textSecondary }]}>
              {t("settings.reminder.previewNote")}
            </Text>
          </View>

          {scheduledCount > 0 ? (
            <Text style={[styles.countHint, { color: colors.textSecondary }]}>
              {t("settings.reminder.countHint", { count: scheduledCount })}
            </Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

function buildDate(hour: number, minute: number): Date {
  const d = new Date();
  d.setHours(hour, minute, 0, 0);
  return d;
}

const styles = StyleSheet.create({
  section: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    marginBottom: 12,
  },
  rowTop: { flexDirection: "row", alignItems: "center", gap: 12 },
  iconTile: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 15, fontWeight: "700" },
  subtitle: { fontSize: 12, marginTop: 2, lineHeight: 16 },
  permBanner: {
    marginTop: 14,
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  permTitle: { fontSize: 12, fontWeight: "700" },
  permText: { fontSize: 11, marginTop: 2, lineHeight: 15 },
  permBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  body: { marginTop: 14 },
  blockLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.6,
    textTransform: "uppercase",
    marginBottom: 8,
  },
  daysRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  dayChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  dayPill: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    minWidth: 42,
    alignItems: "center",
  },
  timeBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  timeText: {
    flex: 1,
    fontSize: 20,
    fontWeight: "700",
    letterSpacing: 1,
  },
  iosDoneBtn: {
    alignSelf: "flex-end",
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 10,
    marginTop: 8,
  },
  preview: {
    marginTop: 16,
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
  },
  previewHead: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 6 },
  previewMsg: { fontSize: 14, lineHeight: 20, fontStyle: "italic" },
  previewNote: { fontSize: 11, marginTop: 8, lineHeight: 15 },
  countHint: {
    fontSize: 11,
    marginTop: 10,
    textAlign: "center",
    fontStyle: "italic",
  },
});
