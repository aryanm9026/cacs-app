import { openStorage } from "./runtime.cjs";

export const storage = openStorage();

export function readJSON(key, fallback = null) {
  const value = storage?.getString(key);
  if (value == null) return fallback;
  try {
    return JSON.parse(value);
  } catch {
    storage.remove(key);
    return fallback;
  }
}

export function writeJSON(key, value) {
  if (!storage) throw new Error("Local storage is unavailable.");
  if (value == null) storage.remove(key);
  else storage.set(key, JSON.stringify(value));
}
