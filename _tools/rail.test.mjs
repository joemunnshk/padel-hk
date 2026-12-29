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
