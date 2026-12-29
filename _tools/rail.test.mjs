import test from "node:test";
import assert from "node:assert/strict";
import { stations } from "../rail-data.js";
globalThis.location = { search: "" };
const { journeys } = await import("../transit.js");
test("All station and venue combinations", () => {
  assert.equal(Object.keys(stations).length, 98);
  for (const code in stations) {
    const options = Object.values(journeys(code));
    assert.equal(options.length, 6);
    for (const r of options) {
      assert.ok(Number.isFinite(r.min) && r.min > 0 && r.min < 180, code);
      assert.ok(code === "AWE" || Number.isFinite(r.fare), code);
      assert.doesNotMatch(r.steps, /undefined|NaN/);
    }
  }
});
test("Local trips and connections", () => {
  assert.equal(journeys("TAK").tp.fare, 0);
  assert.equal(journeys("KAT").pm.min, 6);
  assert.equal(journeys("TSY").mw.fare, 13.8);
  assert.equal(journeys("SUN").db.fare, 17.6);
  assert.match(journeys("CEN").tp.steps, /Island Line → Tai Koo/);
  assert.match(
    journeys("CEN", { date: "2027-01-04", time: "18:00", duration: 60 }).db
      .steps,
    /ferry/,
  );
});
const { areas, districts } = await import("../areas.js");
const { matches, origins, mapOrigin } = await import("../transit.js");
test("All 18 districts have local landmarks and cover every origin once", () => {
  assert.equal(Object.keys(districts).length, 18);
  const all = Object.keys(districts).flatMap((k) => {
    const codes = matches("", k);
    assert.ok(
      codes.some((c) => areas[c]),
      k,
    );
    return codes;
  });
  assert.deepEqual(all.sort(), Object.keys(origins).sort());
  assert.equal(matches("馬灣")[0], "ma-wan");
  assert.equal(matches("DB")[0], "discovery-bay");
  assert.equal(matches("Discovery Bay North")[0], "db-north");
  assert.ok(matches("Tsuen Wan District").includes("ma-wan"));
  assert.ok(matches("Islands").includes("discovery-bay"));
  assert.equal(matches("Ma Wan", "islands").length, 0);
  assert.doesNotMatch(mapOrigin("ma-wan"), /MTR/);
});
test("Residential origins support all venues with and without a game time", () => {
  for (const key of Object.keys(areas)) {
    for (const plan of [
      null,
      { date: "2027-01-04", time: "18:00", duration: 60 },
    ]) {
      const routes = Object.values(journeys(key, plan));
      assert.equal(routes.length, 6);
      for (const r of routes) {
        assert.ok(Number.isFinite(r.min) && r.min > 0, key);
        assert.ok(r.fare === null || Number.isFinite(r.fare), key);
        assert.doesNotMatch(r.steps, /undefined|NaN/);
      }
    }
  }
});
test("Nearby courts stay walkable", () => {
  for (const [key, id] of [
    ["discovery-bay", "db"],
    ["ma-wan", "mw"],
    ["park-island", "mw"],
    ["sai-kung", "sk"],
  ]) {
    const all = journeys(key);
    assert.equal(all[id].fare, 0);
    assert.equal(
      all[id].min,
      Math.min(...Object.values(all).map((r) => r.min)),
    );
    assert.match(all[id].steps, /Walk/);
  }
  assert.match(journeys("discovery-bay").pm.steps, /DB03R/);
  assert.match(journeys("ma-wan").pm.steps, /NR330/);
});
