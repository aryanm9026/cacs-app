import { createMMKV } from "react-native-mmkv";

export const storage = createMMKV({ id: "blitzschlag-27" });

export function readJSON(key, fallback = null) {
  const value = storage.getString(key);
  if (value == null) return fallback;
  try {
    return JSON.parse(value);
  } catch {
    storage.remove(key);
    return fallback;
  }
}

export function writeJSON(key, value) {
  if (value == null) storage.remove(key);
  else storage.set(key, JSON.stringify(value));
}
