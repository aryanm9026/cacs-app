export const filters = ["Live Now", "Free", "Solo", "Team", "Day 1", "Day 2", "Day 3"];
export const sorts = ["Time", "Prize Pool", "Popularity"];

export function isLive(item, now) {
  return now >= item.startAt && now < item.endAt;
}

export function filterEvents(events, selected, now) {
  const days = selected.filter((key) => key.startsWith("Day "));
  const solo = selected.includes("Solo");
  const team = selected.includes("Team");
  return events.filter((item) =>
    (!days.length || days.includes("Day " + item.day)) &&
    (!selected.includes("Live Now") || isLive(item, now)) &&
    (!selected.includes("Free") || item.fee === 0) &&
    (solo === team || (solo ? item.teamSize.min === 1 : item.teamSize.max > 1))
  );
}

export function sortEvents(events, mode) {
  const field = mode === "Popularity" ? "popularity" : mode === "Prize Pool" ? "prizePool" : null;
  return [...events].sort((a, b) => (field && b[field] - a[field]) || a.startAt - b.startAt);
}

export function recommend(events, tags) {
  const weight = (item) => item.tags.filter((tag) => tags.includes(tag)).length;
  return [...events].sort((a, b) => weight(b) - weight(a) || b.popularity - a.popularity).slice(0, 6);
}

export function remaining(ms) {
  const minutes = Math.max(0, Math.ceil(ms / 60_000));
  if (minutes < 60) return minutes + "m";
  if (minutes < 1440) return Math.floor(minutes / 60) + "h " + minutes % 60 + "m";
  return Math.floor(minutes / 1440) + "d " + Math.floor(minutes % 1440 / 60) + "h";
}

export function timelinePosition(slots, now) {
  if (!slots.length || now < slots[0].startAt) return null;
  let index = slots.length - 1;
  while (index > 0 && slots[index].startAt > now) index--;
  const end = slots[index + 1]?.startAt ?? Math.max(...slots.map((slot) => slot.endAt));
  if (now >= end) return null;
  return { index, fraction: (now - slots[index].startAt) / (end - slots[index].startAt) };
}
