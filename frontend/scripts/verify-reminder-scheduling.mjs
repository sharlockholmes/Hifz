import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ts = require("typescript");
const source = readFileSync(new URL("../src/notifications/reminders.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;

let nextId = 0;
const scheduled = [];
const channels = [];
const Notifications = {
  AndroidImportance: { HIGH: 6 },
  AndroidNotificationPriority: { HIGH: "high" },
  SchedulableTriggerInputTypes: { WEEKLY: "weekly" },
  setNotificationHandler() {},
  async getNotificationChannelAsync() { return null; },
  async deleteNotificationChannelAsync() {},
  async setNotificationChannelAsync(id, config) { channels.push({ id, config }); },
  async getAllScheduledNotificationsAsync() { return [...scheduled]; },
  async cancelScheduledNotificationAsync(id) {
    const index = scheduled.findIndex((entry) => entry.identifier === id);
    if (index >= 0) scheduled.splice(index, 1);
  },
  async scheduleNotificationAsync(request) {
    const identifier = `test-${++nextId}`;
    scheduled.push({ identifier, ...request });
    return identifier;
  },
  async getPermissionsAsync() { return { status: "granted", canAskAgain: true }; },
  async requestPermissionsAsync() { return { status: "granted", canAskAgain: true }; },
};
const module = { exports: {} };
const mockRequire = (id) => {
  if (id === "expo-notifications") return Notifications;
  if (id === "react-native") return { Platform: { OS: "android" }, Linking: { openSettings: async () => {} } };
  throw new Error(`Unexpected module: ${id}`);
};
new Function("require", "exports", "module", compiled)(mockRequire, module.exports, module);
const reminders = module.exports;

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const allDays = [1, 2, 3, 4, 5, 6, 7];
const noDaysCount = await reminders.applyReminderSettings({ enabled: true, weekdays: [], hour: 20, minute: 0 });
assert(noDaysCount === 0 && scheduled.length === 0, "An empty day selection scheduled a reminder");

const mondayCount = await reminders.applyReminderSettings({ enabled: true, weekdays: [1], hour: 20, minute: 0 });
assert(mondayCount === 1 && scheduled.length === 1 && scheduled[0].trigger.weekday === 2, "Monday-only mapping is incorrect");

const alternatingCount = await reminders.applyReminderSettings({ enabled: true, weekdays: [1, 3, 5], hour: 20, minute: 0 });
assert(alternatingCount === 3 && scheduled.length === 3, "Three selected weekdays did not create three schedules");

const firstCount = await reminders.applyReminderSettings({ enabled: true, weekdays: allDays, hour: 20, minute: 0 });
assert(firstCount === 7, `Expected seven daily schedules, got ${firstCount}`);
assert(scheduled.length === 7, "Scheduled count does not match seven-day plan");
assert(new Set(scheduled.map((entry) => entry.trigger.weekday)).size === 7, "Weekday mapping created duplicates");
assert(scheduled.every((entry) => entry.trigger.hour === 20 && entry.trigger.minute === 0), "Initial time is incorrect");
assert(scheduled.every((entry) => entry.content.sound === "default" && entry.content.priority === "high"), "Heads-up notification content is not high-priority with sound");
assert(channels.at(-1)?.id === "hifz-reminders" && channels.at(-1)?.config.importance === 6, "Android channel is not HIGH");

const deduplicatedCount = await reminders.applyReminderSettings({ enabled: true, weekdays: [1, 1, 7], hour: 6, minute: 5 });
assert(deduplicatedCount === 2 && scheduled.length === 2, "Duplicate weekday persistence was not deduplicated");
assert(scheduled.every((entry) => entry.trigger.hour === 6 && entry.trigger.minute === 5), "Changing the time left stale schedules");
assert(await reminders.countScheduledReminders() === 2, "Displayed schedule count does not match active schedules");

const disabledCount = await reminders.applyReminderSettings({ enabled: false, weekdays: allDays, hour: 6, minute: 5 });
assert(disabledCount === 0 && scheduled.length === 0, "Disabling reminders did not cancel scheduled reminders");

console.log("Reminder scheduling verification passed: empty, single, multiple, daily, deduplication, replacement, count, and disable cancellation.");
