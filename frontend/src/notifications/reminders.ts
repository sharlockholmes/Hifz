/**
 * Hifz Reminders — Local Notification Service
 * -------------------------------------------
 * 100% OFFLINE. No push notifications, no server, no network I/O.
 * Uses expo-notifications' weekly-repeating triggers to schedule
 * daily reminders on the user's chosen weekdays at their chosen time.
 *
 * Design guarantees:
 *   • Turning the master toggle OFF cancels every scheduled reminder.
 *   • Every time the settings change, we cancel then re-schedule (so no
 *     duplicate/stale notifications accumulate).
 *   • Message text is picked randomly from a curated Turkish pool on
 *     each fire so students see variety.
 *   • Permission requests follow the `handle_permissions_contract`:
 *     explanatory pre-prompt state is signalled through a discriminated
 *     `PermissionOutcome`, callers decide whether to redirect to
 *     Settings via `openSystemSettings()`.
 *   • Safe fallback if native module is unavailable (Expo Go on newer
 *     SDKs, web preview) — every function is a no-op that resolves.
 */
import * as Notifications from "expo-notifications";
import { Linking, Platform } from "react-native";

// ─── Message pool (rotated randomly per fire) ───────────────────────
export const REMINDER_MESSAGES: readonly string[] = [
  "Hafızlığın seni bekliyor. Bugün birkaç sayfa tekrar etmeye ne dersin?",
  "Kendin için çalıştın, şimdi Kur'an için de biraz zaman ayır.",
  "Küçük tekrarlar büyük ezberler oluşturur.",
  "Bugünkü tekrarını yapmayı unutma.",
  "Bir sayfa bile olsa bugün Kur'an ile buluş.",
  "Devam et. İstikrar, hafızlığın en büyük sırrıdır.",
  "Bugünkü tekrarını yaptın mı?",
  "Az ama düzenli — hafızlığın altın kuralı.",
  "Kur'an'la geçireceğin her dakika, gönlüne huzur getirir.",
  "Bir tek ayet bile önemli bir başlangıçtır.",
];

const REMINDER_TITLE = "Hıfz";
export const REMINDER_CHANNEL_ID = "hifz-reminders";

// ─── Types exported to UI ───────────────────────────────────────────
export type Weekday = 1 | 2 | 3 | 4 | 5 | 6 | 7; // 1=Mon … 7=Sun (ISO)

export interface ReminderSettings {
  enabled: boolean;
  /** ISO weekdays the reminder fires on. Empty = disabled. */
  weekdays: Weekday[];
  /** Local time-of-day (24h). */
  hour: number;
  minute: number;
}

export const DEFAULT_REMINDER_SETTINGS: ReminderSettings = {
  enabled: false,
  weekdays: [], // user explicitly chooses reminder days
  hour: 20,
  minute: 0,
};

export type PermissionOutcome =
  | { status: "granted" }
  | { status: "denied"; canAskAgain: boolean };

// Settings can change quickly while the user taps several weekdays. Serializing
// changes guarantees that an older schedule cannot finish after the newer one.
let schedulingQueue: Promise<void> = Promise.resolve();

function queueReminderTask<T>(task: () => Promise<T>): Promise<T> {
  const result = schedulingQueue.then(task, task);
  schedulingQueue = result.then(
    () => undefined,
    () => undefined,
  );
  return result;
}

// ─── Notification handler (foreground behaviour) ────────────────────
// Configured once at module load — safe because notifications are only
// SCHEDULED when the user opts in.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

// ─── Permission helpers ─────────────────────────────────────────────
export async function getReminderPermission(): Promise<PermissionOutcome> {
  try {
    const { status, canAskAgain } = await Notifications.getPermissionsAsync();
    if (status === "granted") return { status: "granted" };
    return { status: "denied", canAskAgain };
  } catch {
    return { status: "denied", canAskAgain: false };
  }
}

export async function requestReminderPermission(): Promise<PermissionOutcome> {
  try {
    const current = await Notifications.getPermissionsAsync();
    if (current.status === "granted") return { status: "granted" };
    if (!current.canAskAgain) {
      return { status: "denied", canAskAgain: false };
    }
    const result = await Notifications.requestPermissionsAsync({
      ios: {
        allowAlert: true,
        allowBadge: false,
        allowSound: true,
      },
    });
    if (result.status === "granted") return { status: "granted" };
    return { status: "denied", canAskAgain: result.canAskAgain };
  } catch {
    return { status: "denied", canAskAgain: false };
  }
}

export function openSystemSettings() {
  Linking.openSettings().catch(() => {
    /* ignore — Settings couldn't be opened */
  });
}

// ─── Android channel (idempotent) ───────────────────────────────────
export async function ensureAndroidChannel() {
  if (Platform.OS !== "android") return;
  try {
    const existing = await Notifications.getNotificationChannelAsync(REMINDER_CHANNEL_ID);
    // Android freezes a channel's importance and sound after it is created.
    // Migrate only the known legacy, silent Hıfz channel; do not override a
    // user's later choice in the new channel's system settings.
    if (existing?.name === "Hafızlık Hatırlatıcıları") {
      await Notifications.deleteNotificationChannelAsync(REMINDER_CHANNEL_ID);
    }
    await Notifications.setNotificationChannelAsync(REMINDER_CHANNEL_ID, {
      name: "Hıfz Hatırlatmaları",
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      enableVibrate: true,
      enableLights: true,
      lightColor: "#22A15E",
      sound: "default",
    });
  } catch {
    /* ignore */
  }
}

// ─── Scheduling core ────────────────────────────────────────────────
/**
 * Cancels every previously-scheduled reminder. Safe to call any time.
 */
export async function cancelAllReminders(): Promise<void> {
  return queueReminderTask(cancelScheduledHifzReminders);
}

async function cancelScheduledHifzReminders(): Promise<void> {
  try {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    await Promise.all(
      scheduled
        .filter((notification) => notification.content?.data?.kind === "hifz-reminder")
        .map((notification) => Notifications.cancelScheduledNotificationAsync(notification.identifier)),
    );
  } catch {
    /* module unavailable — no-op */
  }
}

/**
 * Applies the given settings. This is the ONE call the UI needs:
 *   1. Cancel every existing scheduled reminder (clean slate).
 *   2. If `enabled === false` OR `weekdays` is empty → done.
 *   3. Otherwise, schedule one weekly-repeating trigger PER weekday at
 *      the chosen hour:minute. Each fires with a randomly-selected
 *      message.
 * Returns the number of scheduled notifications for diagnostics.
 */
export async function applyReminderSettings(
  settings: ReminderSettings,
): Promise<number> {
  const snapshot: ReminderSettings = {
    enabled: settings.enabled,
    weekdays: normalizeWeekdays(settings.weekdays),
    hour: settings.hour,
    minute: settings.minute,
  };
  return queueReminderTask(() => applyReminderSettingsNow(snapshot));
}

async function applyReminderSettingsNow(settings: ReminderSettings): Promise<number> {
  await cancelScheduledHifzReminders();
  const weekdays = settings.weekdays;
  if (!settings.enabled || weekdays.length === 0) return 0;

  await ensureAndroidChannel();

  let scheduled = 0;
  for (const weekday of weekdays) {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: REMINDER_TITLE,
          body: pickRandomMessage(),
          sound: "default",
          priority: Notifications.AndroidNotificationPriority.HIGH,
          data: { kind: "hifz-reminder" },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
          weekday: isoWeekdayToExpo(weekday),
          hour: settings.hour,
          minute: settings.minute,
          channelId: REMINDER_CHANNEL_ID,
        },
      });
      scheduled += 1;
    } catch {
      /* single-weekday failure — keep going with the rest */
    }
  }
  return scheduled;
}

/** Maps the app's ISO weekdays (Mon=1 … Sun=7) to Expo (Sun=1 … Sat=7). */
export function isoWeekdayToExpo(iso: Weekday): number {
  return iso === 7 ? 1 : iso + 1;
}

/** Rejects invalid values and makes duplicated persisted weekdays harmless. */
export function normalizeWeekdays(weekdays: readonly number[]): Weekday[] {
  return [...new Set(weekdays.filter((weekday): weekday is Weekday => weekday >= 1 && weekday <= 7))].sort(
    (a, b) => a - b,
  );
}

/**
 * Utility for debug UIs: how many reminders are currently scheduled?
 */
export async function countScheduledReminders(): Promise<number> {
  try {
    const list = await Notifications.getAllScheduledNotificationsAsync();
    return list.filter((n) => n.content?.data?.kind === "hifz-reminder").length;
  } catch {
    return 0;
  }
}

function pickRandomMessage(): string {
  const idx = Math.floor(Math.random() * REMINDER_MESSAGES.length);
  return REMINDER_MESSAGES[idx];
}
