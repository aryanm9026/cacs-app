import { create } from "zustand";
import { vibes } from "../data/settings.js";
import { readJSON, writeJSON } from "../lib/storage.js";

function readIds(key) {
  const ids = readJSON(key);
  return Array.isArray(ids) ? [...new Set(ids.filter((id) => typeof id === "string"))] : [];
}

const selected = readIds("vibes").filter((tag) => vibes.includes(tag));
const savedCalendar = readJSON("calendar", {});

// Older versions saved "registrations" locally. Preserve them as removable bookmarks.
function loadBookmarks() {
  const bookmarks = readIds("bookmarkedIds");
  const previous = readIds("registeredIds");
  if (!previous.length) return bookmarks;
  const merged = [...new Set([...bookmarks, ...previous])];
  writeJSON("bookmarkedIds", merged);
  writeJSON("registeredIds", null);
  return merged;
}

function loadPass() {
  const pass = readJSON("pass");
  if (pass?.type === "demo") {
    writeJSON("pass", null);
    return null;
  }
  return typeof pass?.qr === "string" && pass.qr.trim() && !pass.qr.startsWith("DEMO-") ? pass : null;
}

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
    bookmarkedIds: loadBookmarks(),
    readAnnouncementIds: readIds("readAnnouncementIds"),
    vibes: selected.length === 3 ? selected : [],
    pass: loadPass(),
    calendar: savedCalendar && typeof savedCalendar === "object" ? savedCalendar : {},

    toggleBookmark(id) {
      setMembership("bookmarkedIds", id, !get().bookmarkedIds.includes(id));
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
    setCalendarEntry(id, entry) {
      update("calendar", { ...get().calendar, [id]: entry });
    },
  };
});

export function useIsSaved(id) {
  return useAppStore((state) => state.bookmarkedIds.includes(id));
}
