import { create } from "zustand";
import { festivalApi } from "../services/api.js";
import { vibes } from "../data/settings.js";
import { readJSON, writeJSON } from "../lib/storage.js";

function readIds(key) {
  const ids = readJSON(key);
  return Array.isArray(ids) ? [...new Set(ids.filter((id) => typeof id === "string"))] : [];
}

const selected = readIds("vibes").filter((tag) => vibes.includes(tag));
const savedCalendar = readJSON("calendar", {});

export const useAppStore = create((set, get) => {
  function update(key, value) {
    writeJSON(key, value);
    set({ [key]: value });
  }

  function setMembership(key, id, enabled) {
    const ids = get()[key];
    if (ids.includes(id) === enabled) return;
    update(key, enabled ? [...ids, id] : ids.filter((item) => item !== id));
  }

  return {
    bookmarkedIds: readIds("bookmarkedIds"),
    registeredIds: readIds("registeredIds"),
    readAnnouncementIds: readIds("readAnnouncementIds"),
    vibes: selected.length === 3 ? selected : [],
    pass: readJSON("pass"),
    calendar: savedCalendar && typeof savedCalendar === "object" ? savedCalendar : {},

    toggleBookmark(id) {
      setMembership("bookmarkedIds", id, !get().bookmarkedIds.includes(id));
    },
    async registerForEvent(id) {
      if (get().registeredIds.includes(id)) return;
      const result = await festivalApi.registerForEvent(id);
      if (result?.status !== "demo" || result.eventId !== id) {
        throw new Error("Could not save this demo event.");
      }
      setMembership("registeredIds", id, true);
    },
    markAnnouncementRead(id) {
      setMembership("readAnnouncementIds", id, true);
    },
    setVibes(tags) {
      const unique = [...new Set(tags)];
      if (unique.length !== 3 || !unique.every((tag) => vibes.includes(tag))) return false;
      update("vibes", unique);
      return true;
    },
    async previewPass() {
      const pass = await festivalApi.getPass();
      if (pass?.type !== "demo" || typeof pass.qr !== "string" || !pass.qr) throw new Error("Demo pass unavailable.");
      update("pass", pass);
    },
    removeDemoPass() {
      if (get().pass?.type === "demo") update("pass", null);
    },
    setCalendarEntry(id, entry) {
      update("calendar", { ...get().calendar, [id]: entry });
    },
  };
});

export function useIsSaved(id) {
  return useAppStore((state) => state.bookmarkedIds.includes(id) || state.registeredIds.includes(id));
}
