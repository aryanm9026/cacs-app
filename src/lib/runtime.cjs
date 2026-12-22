// These packages check native bindings as soon as they are imported. Keep the
// requires inside their branches so Expo Router can evaluate every route in Go.
const { isRunningInExpoGo } = require("expo");
const { TurboModuleRegistry } = require("react-native");

const inGo = isRunningInExpoGo();

exports.openStorage = function openStorage() {
  if (inGo) {
    const { Storage } = require("expo-sqlite/kv-store");
    return {
      getString: (key) => Storage.getItemSync(key),
      set: (key, value) => Storage.setItemSync(key, value),
      remove: (key) => Storage.removeItemSync(key),
    };
  }

  // Never silently switch an installed app to an empty database on upgrade.
  if (!TurboModuleRegistry.get("NitroModules")) return null;
  try {
    return require("react-native-mmkv").createMMKV({ id: "blitzschlag-27" });
  } catch (error) {
    // Nitro may be linked in a binary that still lacks the MMKV factory.
    console.warn("Could not open Blitzschlag storage", error);
    return null;
  }
};

exports.getNativeSheet = function getNativeSheet() {
  if (inGo || !TurboModuleRegistry.get("TrueSheetModule")) return null;
  return require("@lodev09/react-native-true-sheet").TrueSheet;
};

exports.getNotifications = function getNotifications() {
  return inGo ? null : require("expo-notifications");
};

exports.getCalendar = function getCalendar() {
  if (inGo) {
    throw new Error("Open the Blitzschlag development build to add events and reminders. You can still bookmark this event in Expo Go.");
  }
  return require("expo-calendar");
};
