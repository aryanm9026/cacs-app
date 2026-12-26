// These packages check native bindings as soon as they are imported. Keep the
// requires inside their branches so Expo Router can evaluate every route in Go.
const { isRunningInExpoGo } = require("expo");
const { TurboModuleRegistry } = require("react-native");

const inGo = isRunningInExpoGo();

exports.getGoogleSignIn = function getGoogleSignIn() {
  if (inGo || !TurboModuleRegistry.get("NitroModules")) return null;
  const { NitroModules } = require("react-native-nitro-modules");
  // Earlier builds have Nitro for MMKV, but no Google sign-in binding.
  if (!NitroModules.hasHybridObject("NitroGoogleSignin")) return null;
  return require("react-native-nitro-google-signin");
};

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
    throw new Error("Install the Blitzschlag app to add calendar reminders. You can still save this event to My Schedule.");
  }
  return require("expo-calendar");
};
