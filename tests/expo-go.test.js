import assert from "node:assert/strict";
import { mock, test } from "node:test";

// Leave MMKV, True Sheet and notifications unmocked. Importing any of them
// would attempt to load a native binding in this environment and fail.
const disk = new Map();
mock.module("expo", { namedExports: { isRunningInExpoGo: () => true } });
mock.module("react-native", {
  namedExports: {
    Platform: { OS: "android" },
    PermissionsAndroid: {},
    TurboModuleRegistry: { get: () => assert.fail("Expo Go must skip native probes") },
  },
});
mock.module("expo-sqlite/kv-store", {
  namedExports: {
    Storage: {
      getItemSync: (key) => disk.get(key) ?? null,
      setItemSync: (key, value) => disk.set(key, value),
      removeItemSync: (key) => disk.delete(key),
    },
  },
});

const { getNativeSheet, getNotifications, getGoogleSignIn } = await import("../src/lib/runtime.cjs");
const { readFestival } = await import("../src/services/festival.js");
const { useAppStore } = await import("../src/store/useAppStore.js");
const { addToCalendar } = await import("../src/services/calendar.js");

test("Expo Go can load the catalog and inbox without native-only dependencies", () => {
  assert.equal(getNativeSheet(), null);
  assert.equal(getGoogleSignIn(), null);
  assert.equal(getNotifications(), null);
  assert.ok(readFestival().events.length);
  disk.set("festival.catalog", "{");
  assert.ok(readFestival().announcements.length);
  assert.ok(JSON.parse(disk.get("festival.catalog")).schedule.length);
});

test("Expo Go restores SQLite bookmarks and discards a legacy demo pass", async () => {
  const state = useAppStore.getState();
  state.toggleBookmark("panache");
  disk.set("pass", JSON.stringify({ type: "demo", qr: "invalid" }));
  const reloaded = await import("../src/store/useAppStore.js?go-restart");
  const restored = reloaded.useAppStore.getState();
  assert.deepEqual(restored.bookmarkedIds, ["panache"]);
  assert.equal(restored.pass, null);
  assert.equal(disk.has("pass"), false);
});

test("Expo Go explains calendar availability without recording a false save", async () => {
  const event = { id: "future", startAt: Date.now() + 60_000, endAt: Date.now() + 120_000 };
  await assert.rejects(addToCalendar(event), /Install the Blitzschlag app/);
  assert.equal(disk.has("calendar"), false);
});
