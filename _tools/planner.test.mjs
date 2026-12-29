import assert from "node:assert/strict";
import test from "node:test";
import { clubs } from "../clubs.js";
import { ferries } from "../schedules.js";
globalThis.location = { search: "" };
const { enrich } = await import("../data.js");
const { quote, day, sail, taxi, distance, estimate } =
  await import("../planner.js");
const venue = (id) => enrich(clubs.find((c) => c.id === id));
const plan = {
  date: "2027-01-04",
  time: "17:30",
  duration: 60,
  players: 4,
  rackets: 0,
  balls: 0,
  guests: 0,
};
const cost = (id, patch = {}) => quote(venue(id), { ...plan, ...patch });
test("Hong Kong holidays and weekend timetables", () => {
  assert.equal(day("2027-01-01"), 2);
  assert.equal(day("2027-01-02"), 1);
  assert.equal(day("2027-01-03"), 2);
  assert.equal(day(plan.date), 0);
  assert.equal(cost("mw", { date: "2027-01-01", time: "08:00" }).total, 200);
  assert.equal(cost("db", { date: "2027-01-02" }).total, 280);
  assert.equal(cost("pm", { date: "2027-01-03", time: "11:00" }).total, 780);
});
test("crossing cutoffs, rentals, guests and closing times", () => {
  assert.equal(cost("mw").court, 150);
  assert.equal(cost("mw", { rackets: 4, balls: 1 }).total, 405);
  assert.equal(cost("db", { time: "16:30", guests: 2 }).total, 360);
  assert.equal(cost("pm", { time: "16:30" }).total, 730);
  assert.equal(cost("pm", { time: "23:00" }).total, 780);
  assert.equal(cost("mw", { time: "21:30" }).total, undefined);
});
test("unpublished tariffs are never exact totals", () => {
  for (const c of ["gp", "tp", "sk"]) assert.equal(cost(c).total, undefined);
  assert.equal(cost("sk", { duration: 90 }).floor, 480);
  assert.match(
    estimate(venue("sk"), { ...plan, duration: 90, rackets: 2 }),
    /2023/,
  );
});
test("ferries omit weekday bus substitutions in both directions", () => {
  const [out, back] = ferries.mw[0];
  assert.ok(!out.includes(1050) && !out.includes(1200));
  assert.ok(!back.includes(1020) && !back.includes(1170));
  assert.match(sail(venue("mw"), plan), /14:30<\/b> · Return <b>20:00/);
  assert.match(
    sail(venue("db"), { ...plan, time: "07:00" }),
    /No suitable sailing/,
  );
});
test("urban meter and straight-line distance", () => {
  assert.equal(taxi(2, 0, 0), "29.0");
  assert.equal(taxi(9, 0, 0), "102.5");
  assert.equal(taxi(10, 1, 25), "135.9");
  const c = venue("mw");
  assert.equal(
    distance(c, { latitude: c.coords[0], longitude: c.coords[1] }),
    0,
  );
});
