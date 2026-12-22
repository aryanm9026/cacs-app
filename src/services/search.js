import Fuse from "fuse.js";
import { useMemo } from "react";

const fields = {
  events: ["title", "club", "venueName", "tags", "categoryName"],
  faqs: ["question", "answer"],
  announcements: ["title", "body"],
  venues: ["name", "fullName", "landmark"],
  schedule: ["title", "venueName", "categoryName"],
};
const homeGroups = ["events", "faqs", "announcements", "venues"];

function index(items, keys) {
  const fuse = new Fuse(items, { keys, threshold: 0.32, ignoreLocation: true });
  return (query, limit = -1) => {
    const text = query.trim();
    if (!text) return items;
    return fuse.search(text, { limit }).map((result) => result.item);
  };
}

/** Build once per snapshot. Home returns populated sections. Events and Schedule return matching rows. */
export function createSearch(data) {
  const indexes = Object.fromEntries(
    Object.entries(fields).map(([group, keys]) => [group, index(data[group], keys)]),
  );
  return {
    events: indexes.events,
    schedule: indexes.schedule,
    home(query, limit = 5) {
      if (!query.trim()) return [];
      return homeGroups.map((group) => ({ group, items: indexes[group](query, limit) }))
        .filter(({ items }) => items.length);
    },
  };
}

export function useFestivalSearch(data) {
  return useMemo(() => createSearch(data), [data]);
}
