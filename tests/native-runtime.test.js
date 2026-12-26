import assert from "node:assert/strict";
import { mock, test } from "node:test";

const modules = new Set();
mock.module("expo", { namedExports: { isRunningInExpoGo: () => false } });
mock.module("react-native", {
  namedExports: { TurboModuleRegistry: { get: (key) => modules.has(key) ? {} : null } },
});
const { getNativeSheet, getGoogleSignIn, openStorage } = await import("../src/lib/runtime.cjs");

test("an old binary missing both modules can load routes without opening a different database", async () => {
  assert.equal(getNativeSheet(), null);
  assert.equal(getGoogleSignIn(), null);
  const { storage, writeJSON } = await import("../src/lib/storage.js");
  assert.equal(storage, null);
  const { readFestival } = await import("../src/services/festival.js");
  assert.ok(readFestival().events.length);
  assert.throws(() => writeJSON("pass", {}), /storage is unavailable/);
  const { useAppStore } = await import("../src/store/useAppStore.js");
  assert.deepEqual(useAppStore.getState().bookmarkedIds, []);
});

test("a build with Nitro but no MMKV factory can still show the update screen", (t) => {
  modules.add("NitroModules");
  t.mock.module("react-native-nitro-modules", {
    namedExports: { NitroModules: { hasHybridObject: () => false } },
  });
  assert.equal(getGoogleSignIn(), null);
  const warning = t.mock.method(console, "warn", () => {});
  t.mock.module("react-native-mmkv", {
    namedExports: { createMMKV() { throw new Error("Missing MMKVFactory"); } },
  });
  assert.equal(openStorage(), null);
  assert.match(warning.mock.calls[0].arguments[1].message, /MMKVFactory/);
});

test("linked modules use the original MMKV database and native sheet", () => {
  const TrueSheet = () => {};
  mock.module("@lodev09/react-native-true-sheet", { namedExports: { TrueSheet } });
  mock.module("react-native-mmkv", { namedExports: { createMMKV: ({ id }) => ({ id }) } });
  modules.add("NitroModules");
  modules.add("TrueSheetModule");
  assert.deepEqual(openStorage(), { id: "blitzschlag-27" });
  assert.equal(getNativeSheet(), TrueSheet);
});
