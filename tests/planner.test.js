import assert from "node:assert/strict";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import { filterEvents, recommend, remaining, sortEvents, timelinePosition } from "../src/services/planner.js";
import { focusVenue, mapBridge, readMapMessage } from "../src/services/maps.js";
import { venues } from "../src/data/venues.js";

const rows = [
  { id: "a", day: 1, startAt: 10, endAt: 40, fee: 0, teamSize: { min: 1, max: 1 }, tags: ["Tech"], prizePool: 0, popularity: 9 },
  { id: "b", day: 1, startAt: 20, endAt: 30, fee: 200, teamSize: { min: 3, max: 6 }, tags: ["Dance"], prizePool: 900, popularity: 6 },
  { id: "c", day: 2, startAt: 60, endAt: 80, fee: null, teamSize: { min: 1, max: 1 }, tags: ["Music"], prizePool: 200, popularity: 7 },
];

test("filters combine independent constraints, with OR within days and team types", () => {
  assert.deepEqual(filterEvents(rows, ["Free", "Solo"], 0), [rows[0]]);
  assert.deepEqual(filterEvents(rows, ["Solo", "Team", "Day 1", "Day 2"], 0), rows);
  assert.deepEqual(filterEvents(rows, ["Live Now", "Team"], 20), [rows[1]]);
  assert.deepEqual(filterEvents(rows, ["Live Now"], 30), [rows[0]]);
});

test("sort and recommendations preserve the original schedule", () => {
  assert.equal(sortEvents(rows, "Prize Pool")[0].id, "b");
  assert.equal(sortEvents(rows, "Popularity")[1].id, "c");
  assert.equal(recommend(rows, ["Music", "Chaos", "Dance"])[0].id, "c");
  assert.deepEqual(rows.map((row) => row.id), ["a", "b", "c"]);
});

test("NOW marker interpolates between starts and respects overlapping final slots", () => {
  const day = rows.slice(0, 2);
  assert.equal(timelinePosition(day, 9), null);
  assert.deepEqual(timelinePosition(day, 15), { index: 0, fraction: 0.5 });
  assert.deepEqual(timelinePosition(day, 30), { index: 1, fraction: 0.5 });
  assert.equal(timelinePosition(day, 40), null);
  assert.equal(remaining(8_040_000), "2h 14m");
});

test("map messages accept the deployed origin only and reject malformed input", () => {
  const url = "https://mapsnit.co.in/";
  assert.equal(readMapMessage({ url, data: "bad" }), null);
  const data = JSON.stringify({ action: "MAP_READY" });
  assert.equal(readMapMessage({ url: "https://mapsnit.co.in.example.org/", data }), null);
  assert.equal(readMapMessage({ url: "https://www.mapsnit.co.in.example.org/", data }), null);
  assert.equal(readMapMessage({ url: "https://www.mapsnit.co.in/", data }).action, "MAP_READY");
  assert.equal(readMapMessage({ url, data }).action, "MAP_READY");
  assert.deepEqual(focusVenue(venues[0]), { action: "FOCUS_VENUE", venueId: "vltc", venueName: "VLTC", autoRoute: true });
});

test("WebView adapter waits for Leaflet and selects directions for a matched venue", () => {
  const posted = [];
  let observe, receive, attempt, routed = false, loaded = false;
  const button = { textContent: "Directions", click: () => { routed = true; } };
  const document = {
    getElementById: () => true,
    querySelector: (selector) => {
      if (loaded && [".app", ".leaflet-container"].includes(selector)) return {};
      return selector === ".place-head h2" && loaded ? { textContent: "VLTC" } : null;
    },
    querySelectorAll: (selector) => selector === ".details button" ? [button] : [],
    addEventListener: (_, listener) => { receive = listener; },
  };
  runInNewContext(mapBridge, {
    window: { ReactNativeWebView: { postMessage: (s) => posted.push(JSON.parse(s)) }, addEventListener() {} },
    location: { origin: "https://www.mapsnit.co.in" }, document,
    MutationObserver: class { constructor(fn) { observe = fn; } observe() {} },
    setInterval: (fn) => { attempt = fn; return 1; }, clearInterval() {},
  });
  assert.equal(posted.length, 0);
  loaded = true;
  observe();
  assert.equal(posted[0].action, "MAP_READY");
  receive({ data: JSON.stringify(focusVenue(venues[0])) });
  attempt();
  assert.ok(routed);
});
