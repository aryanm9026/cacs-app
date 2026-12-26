import assert from "node:assert/strict";
import { mock, test } from "node:test";

const platform = { OS: "ios" };
const grants = { read: "granted", write: "granted" };
const calendar = {
  isPrimary: true, allowsModifications: true,
  createEvent: mock.fn(async () => ({ id: "system-event" })),
};
const requestCalendarPermissions = mock.fn(async () => ({ granted: true }));
const scheduleNotificationAsync = mock.fn(async () => "local-alert");
const getPermissionsAsync = mock.fn(async () => ({ granted: true }));
const channel = mock.fn(async () => {});
const disk = new Map();
mock.module("expo", { namedExports: { isRunningInExpoGo: () => false } });

mock.module("react-native", {
  namedExports: {
    Platform: platform,
    TurboModuleRegistry: { get: () => ({}) },
    PermissionsAndroid: {
      PERMISSIONS: { READ_CALENDAR: "read", WRITE_CALENDAR: "write" },
      RESULTS: { GRANTED: "granted" },
      requestMultiple: async () => grants,
    },
  },
});
mock.module("expo-calendar", {
  namedExports: {
    requestCalendarPermissions,
    getDefaultCalendarSync: () => calendar,
    EntityTypes: { EVENT: "event" },
    getCalendars: async () => [{ allowsModifications: false }, { allowsModifications: true }, calendar],
  },
});
mock.module("expo-notifications", {
  namedExports: {
    SchedulableTriggerInputTypes: { DATE: "date" },
    AndroidImportance: { DEFAULT: 3 },
    setNotificationChannelAsync: channel,
    getPermissionsAsync,
    scheduleNotificationAsync,
  },
});
mock.module("react-native-mmkv", {
  namedExports: {
    createMMKV: () => ({ getString: (key) => disk.get(key), set: (key, value) => disk.set(key, value) }),
  },
});
const { addToCalendar } = await import("../src/services/calendar.js");
const event = {
  id: "show", title: "Concert", venueName: "OAT",
  startAt: Date.now() + 3_600_000, endAt: Date.now() + 7_200_000,
};

test("iOS requests write-only access and duplicate taps schedule just one alarm", async () => {
  const [first, second] = await Promise.all([addToCalendar(event), addToCalendar(event)]);
  assert.equal(first.reminder, "scheduled");
  assert.deepEqual(first, second);
  assert.deepEqual(requestCalendarPermissions.mock.calls[0].arguments, [true]);
  assert.equal(calendar.createEvent.mock.callCount(), 1);
  assert.equal(scheduleNotificationAsync.mock.callCount(), 1);
  const { trigger } = scheduleNotificationAsync.mock.calls[0].arguments[0];
  assert.equal(trigger.date.getTime(), event.startAt - 1_800_000);
  assert.deepEqual(JSON.parse(disk.get("calendar")).show, first);
});

test("tentative events remain marked in the calendar and reminder", async () => {
  await addToCalendar({ ...event, id: "tentative", confirmed: false });
  assert.match(calendar.createEvent.mock.calls.at(-1).arguments[0].title, /tentative/i);
  assert.match(scheduleNotificationAsync.mock.calls.at(-1).arguments[0].content.title, /tentative/i);
});

test("Android checks read and write grants independently", async () => {
  platform.OS = "android";
  for (const key of ["read", "write"]) {
    grants[key] = "denied";
    await assert.rejects(addToCalendar({ ...event, id: key }), new RegExp(key + " access"));
    grants[key] = "granted";
  }
});

test("a notification denial preserves the calendar entry across retries", async () => {
  platform.OS = "android";
  const item = { ...event, id: "retry" };
  const count = calendar.createEvent.mock.callCount();
  getPermissionsAsync.mock.mockImplementationOnce(async () => ({ granted: false, canAskAgain: false }));
  assert.equal((await addToCalendar(item)).reminder, "denied");
  assert.equal((await addToCalendar(item)).reminder, "scheduled");
  assert.equal(calendar.createEvent.mock.callCount(), count + 1);
  const { trigger } = scheduleNotificationAsync.mock.calls.at(-1).arguments[0];
  assert.equal(trigger.channelId, channel.mock.calls.at(-1).arguments[0]);
});

test("skip reminders in the past, reject ended slots", async () => {
  const count = scheduleNotificationAsync.mock.callCount();
  const soon = { ...event, id: "soon", startAt: Date.now() + 60_000 };
  assert.equal((await addToCalendar(soon)).reminder, "too-late");
  assert.equal(scheduleNotificationAsync.mock.callCount(), count);
  await assert.rejects(addToCalendar({ ...event, id: "past", startAt: 1, endAt: 2 }), /ended/);
});
