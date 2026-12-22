import { create } from "zustand";
import { vibes } from "../data/events.js";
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
    setRegistered(id, enabled = true) {
      setMembership("registeredIds", id, enabled);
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
    setPass(pass) {
      update("pass", pass);
    },
    setCalendarEntry(id, entry) {
      update("calendar", { ...get().calendar, [id]: entry });
    },
  };
});

export function useIsSaved(id) {
  return useAppStore((state) => state.bookmarkedIds.includes(id) || state.registeredIds.includes(id));
}
