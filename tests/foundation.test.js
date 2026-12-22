import assert from "node:assert/strict";
import { mock, test } from "node:test";
import { festivalApi } from "../src/services/api.js";
import { getChampionship } from "../src/services/championship.js";
import { createSearch } from "../src/services/search.js";
import { events } from "../src/data/events.js";
import { posters, heroes } from "../src/data/artwork.js";

const disk = new Map();
mock.module("expo", { namedExports: { isRunningInExpoGo: () => false } });
mock.module("react-native", { namedExports: { TurboModuleRegistry: { get: () => ({}) } } });
mock.module("react-native-mmkv", {
  namedExports: {
    createMMKV: () => ({
      getString: (key) => disk.get(key),
      set: (key, value) => disk.set(key, value),
      remove: (key) => disk.delete(key),
    }),
  },
});

const { readFestival, refreshFestival, findClashes, liveAndUpcoming } = await import("../src/services/festival.js");
const { useAppStore } = await import("../src/store/useAppStore.js");

test("all events have one Jaipur time slot, a venue, a category and artwork slots", () => {
  const data = readFestival();
  assert.deepEqual(data.schedule.map((row) => row.id).sort(), events.map((row) => row.id).sort());
  assert.equal(new Set(data.schedule.map((row) => row.id)).size, events.length);
  assert.equal(new Set(data.schedule.map((row) => row.day)).size, 3);
  assert.equal(new Set(data.events.map((row) => row.category)).size, data.categories.length);
  for (const item of data.events) {
    assert.ok(item.startAt < item.endAt && item.venueName && item.categoryName);
    assert.ok(item.id in posters);
    if (item.featured) assert.ok(item.id in heroes);
  }
  assert.equal(new Date(data.schedule[0].startAt).toISOString(), "2027-02-05T04:30:00.000Z");
});

test("the offline catalog recovers from damaged cache and refreshes without network", async () => {
  const snapshot = await refreshFestival();
  assert.deepEqual(readFestival(), snapshot);
  disk.set("festival.catalog", "{");
  assert.deepEqual(readFestival(), snapshot);
  const damaged = JSON.parse(disk.get("festival.catalog"));
  damaged.schedule[0].venueId = "unknown";
  disk.set("festival.catalog", JSON.stringify(damaged));
  assert.deepEqual(readFestival(), snapshot);
});

test("a partial or malformed snapshot is repaired even with a current revision", async () => {
  const expected = await refreshFestival();
  for (const damage of [
    (data) => data.schedule.pop(),
    (data) => { data.events[0].tags = null; },
    (data) => { data.announcements[0] = null; },
    (data) => { data.schedule[0].startAt = "invalid"; },
  ]) {
    const data = JSON.parse(disk.get("festival.catalog"));
    damage(data);
    disk.set("festival.catalog", JSON.stringify(data));
    assert.deepEqual(readFestival(), expected);
    assert.notDeepEqual(JSON.parse(disk.get("festival.catalog")), data);
  }
});

test("search handles typos and groups results across the festival", () => {
  const search = createSearch(readFestival());
  assert.equal(search.events("panche")[0].id, "panache");
  assert.ok(search.events("Dramatics Club").some((row) => row.id === "tamasha"));
  assert.ok(search.events("EDM").some((row) => row.id === "neon-maze"));
  assert.equal(search.schedule("Flagship")[0].category, "flagship");
  assert.ok(search.schedule("VLTC").some((row) => row.id === "beat-lab"));
  assert.deepEqual(search.home("  "), []);
  const groups = ["OAT", "pass"].flatMap((query) => search.home(query).map((row) => row.group));
  assert.deepEqual(new Set(groups), new Set(["events", "faqs", "announcements", "venues"]));
});

test("live window includes the next 30 minutes and excludes ended events", () => {
  const slot = readFestival().schedule[0];
  assert.deepEqual(liveAndUpcoming([slot], slot.startAt - 1_800_001), []);
  assert.deepEqual(liveAndUpcoming([slot], slot.startAt - 1_800_000), [slot]);
  assert.deepEqual(liveAndUpcoming([slot], slot.startAt), [slot]);
  assert.deepEqual(liveAndUpcoming([slot], slot.endAt), []);
});

test("clashes are symmetric, exclude unsaved slots and allow adjacent events", () => {
  const [first, second, third] = readFestival().schedule;
  const slots = [second, first, { ...third, startAt: second.endAt }];
  assert.equal(findClashes(slots, [first.id]).size, 0);
  const clashes = findClashes(slots, slots.map((slot) => slot.id));
  assert.deepEqual(clashes.get(first.id), [second]);
  assert.deepEqual(clashes.get(second.id), [first]);
  assert.ok(!clashes.has(third.id));
});

test("standings reconcile category totals, trends and the user's rank outside the top ten", async () => {
  const { topTen, myTeam } = await getChampionship();
  assert.equal(topTen.length, 10);
  for (const [index, team] of topTen.entries()) {
    assert.equal(team.rank, index + 1);
    assert.equal(team.score, Object.values(team.breakdown).reduce((a, b) => a + b));
    assert.equal(team.rankDelta, team.previousRank - team.rank);
    if (index) assert.ok(topTen[index - 1].score >= team.score);
  }
  assert.equal(myTeam.rank, 12);
  assert.equal(myTeam.gapToNext, 35);
});

test("preferences survive a synchronous store restart, and cleared passes are removed", async (t) => {
  t.mock.method(Date, "now", () => Date.parse("2027-02-01T00:00:00Z"));
  const state = useAppStore.getState();
  state.toggleBookmark("panache");
  await state.registerForEvent("beat-lab");
  state.markAnnouncementRead("opening");
  assert.equal(state.setVibes(["Dance", "Dance", "Music"]), false);
  assert.equal(state.setVibes(["Tech", "Dance", "Music"]), true);
  await state.previewPass();
  const reloaded = await import("../src/store/useAppStore.js?restart");
  const restored = reloaded.useAppStore.getState();
  assert.deepEqual(restored.bookmarkedIds, ["panache"]);
  assert.deepEqual(restored.registeredIds, ["beat-lab"]);
  assert.deepEqual(restored.readAnnouncementIds, ["opening"]);
  assert.deepEqual(restored.vibes, ["Tech", "Dance", "Music"]);
  assert.equal(restored.pass.type, "demo");
  assert.match(restored.pass.qr, /NOT-VALID-FOR-ENTRY/);
  restored.removeDemoPass();
  assert.equal(disk.has("pass"), false);
});

test("festival workflows use dummy data with network requests blocked", async (t) => {
  const network = t.mock.method(globalThis, "fetch", async () => assert.fail("unexpected network request"));
  t.mock.method(Date, "now", () => Date.parse("2027-02-01T00:00:00Z"));
  const catalog = await refreshFestival();
  const { topTen } = await getChampionship();
  assert.ok(catalog.venues.length && catalog.announcements.length && catalog.faqs.length);
  assert.ok(topTen.length);
  const eventId = catalog.events[0].id;
  assert.deepEqual(await festivalApi.registerForEvent(eventId), { eventId, status: "demo" });
  assert.match((await festivalApi.getPass()).qr, /NOT-VALID-FOR-ENTRY/);
  assert.equal(network.mock.callCount(), 0);
});

test("a valid offline snapshot survives restart and a rejected refresh", async (t) => {
  const received = structuredClone(festivalApi.initialCatalog);
  received.events[0].title = "Updated demo title";
  const get = t.mock.method(festivalApi, "getCatalog", async () => received);
  const updated = await refreshFestival();
  assert.ok(updated.events.some((item) => item.title === "Updated demo title"));
  assert.deepEqual(readFestival(), updated);
  get.mock.mockImplementation(async () => ({ ...received, schedule: [] }));
  await assert.rejects(refreshFestival(), /Incomplete festival catalog/);
  assert.deepEqual(readFestival(), updated);
  get.mock.restore();
  await refreshFestival();
});

test("failed and duplicate demo registrations keep the saved schedule consistent", async (t) => {
  const store = (await import("../src/store/useAppStore.js?demo")).useAppStore;
  const state = store.getState();
  const previous = state.registeredIds;
  await assert.rejects(state.registerForEvent("unknown-id"), /unavailable/);
  t.mock.method(Date, "now", () => Date.parse("2027-02-10T00:00:00Z"));
  await assert.rejects(state.registerForEvent("panache"), /ended/);
  assert.deepEqual(store.getState().registeredIds, previous);
  const register = t.mock.method(festivalApi, "registerForEvent", async (eventId) => ({ eventId, status: "demo" }));
  await state.registerForEvent("panache");
  await state.registerForEvent("panache");
  assert.equal(register.mock.callCount(), 1);
  assert.deepEqual(store.getState().registeredIds, [...previous, "panache"]);
});

test("a non-demo pass response is never stored by the preview", async (t) => {
  t.mock.method(festivalApi, "getPass", async () => ({ type: "vip", qr: "sample" }));
  const prior = disk.get("pass");
  await assert.rejects(useAppStore.getState().previewPass(), /unavailable/);
  assert.equal(disk.get("pass"), prior);
});
