import { announcements } from "../data/announcements.js";
import { categories, events } from "../data/events.js";
import { faqs } from "../data/faqs.js";
import { schedule } from "../data/schedule.js";
import { venues } from "../data/venues.js";
import { heroes, posters } from "../data/artwork.js";
import { readJSON, writeJSON } from "../lib/storage.js";

const cacheKey = "festival.catalog";
const bundled = { revision: 2, categories, events, schedule, venues, announcements, faqs };

function byId(items) {
  return new Map(items.map((item) => [item.id, item]));
}

function prepare(data) {
  const venuesById = byId(data.venues);
  const categoriesBySlug = new Map(data.categories.map((item) => [item.slug, item.name]));
  const eventsById = byId(data.events);
  const timeline = data.schedule.map((slot) => {
    const event = eventsById.get(slot.eventId);
    const categoryName = categoriesBySlug.get(event.category);
    const venueName = venuesById.get(slot.venueId).name;
    if (!categoryName || !venueName || !(slot.startAt < slot.endAt)) {
      throw new Error("Invalid schedule slot " + slot.id);
    }
    return {
      ...event, ...slot, categoryName, venueName,
      poster: posters[event.id] ?? null,
      hero: heroes[event.id] ?? null,
    };
  }).sort((a, b) => a.startAt - b.startAt);
  return { ...data, events: timeline, schedule: timeline };
}

/** Read a complete offline snapshot synchronously. A new fixture revision replaces old mock data. */
export function readFestival() {
  const cached = readJSON(cacheKey);
  if (cached?.revision === bundled.revision &&
      Object.keys(bundled).every((key) => key === "revision" || Array.isArray(cached[key]) && cached[key].length)) {
    try {
      return prepare(cached);
    } catch {
      // Broken references should never prevent a cold start.
    }
  }
  const snapshot = prepare(bundled);
  writeJSON(cacheKey, bundled);
  return snapshot;
}

/** Replace the bundled source here when the API is ready. Commit only a complete snapshot. */
export async function refreshFestival() {
  const snapshot = prepare(bundled);
  writeJSON(cacheKey, bundled);
  return snapshot;
}

export function liveAndUpcoming(slots, now = Date.now()) {
  return slots.filter(({ startAt, endAt }) => endAt > now && startAt <= now + 30 * 60_000);
}

export function findClashes(slots, savedIds) {
  const saved = new Set(savedIds);
  const active = slots.filter((slot) => saved.has(slot.eventId)).sort((a, b) => a.startAt - b.startAt);
  const clashes = new Map();
  for (const [i, slot] of active.entries()) {
    for (let j = i + 1; j < active.length && active[j].startAt < slot.endAt; j++) {
      const other = active[j];
      if (!clashes.has(slot.id)) clashes.set(slot.id, []);
      if (!clashes.has(other.id)) clashes.set(other.id, []);
      clashes.get(slot.id).push(other);
      clashes.get(other.id).push(slot);
    }
  }
  return clashes;
}
