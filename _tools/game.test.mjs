import assert from "node:assert/strict";
import test from "node:test";
import { clubs } from "../clubs.js";
globalThis.location = { search: "" };
const { enrich } = await import("../data.js");
const { point, draw } = await import("../play.js");
const { defaults, calculate, parsePlan } = await import("../group.js");
const venues = clubs.map(enrich);
const plan = {
  ...defaults(),
  date: "2027-01-04",
  time: "17:30",
  players: 10,
  courts: 2,
  rackets: 3,
  balls: 1,
};
test("two courts, rentals charged once and individual round trips", () => {
  const scores = calculate(venues, plan, [{ from: "TSY" }], "ma-wan");
  assert.equal(scores.mw.session, 505);
  assert.equal(scores.mw.fares, 27.6);
  assert.equal(scores.mw.cost, 532.6);
  assert.equal(scores.mw.missing, 0);
  assert.equal(scores.db.cost, Infinity);
  assert.equal(
    calculate(venues, { ...plan, courts: 4 }, [], "").mw.cost,
    Infinity,
  );
});
test("validate shared plans and keep one-court links compatible", () => {
  assert.equal(parsePlan(new URLSearchParams({ players: 5 })).courts, 1);
  for (const patch of [
    { players: 0 },
    { time: "18:08" },
    { courts: -2 },
    { players: 2, rackets: 4 },
    { players: 2, guests: 2 },
  ])
    assert.equal(parsePlan(new URLSearchParams(patch)), undefined);
});
test("rotation balances rests for different group sizes and formats", () => {
  for (let n = 4; n <= 32; n++)
    for (const ranked of [true, false])
      for (const courts of [1, 2, 3]) {
        const people = Array.from({ length: n }, (_, id) => ({
          id,
          played: 0,
          score: id,
        }));
        const history = {};
        for (let i = 0; i < 12; i++) {
          const { teams, rest } = draw(people, courts, ranked, history);
          assert.equal(teams.length, Math.min(courts, Math.floor(n / 4)));
          assert.equal(new Set([...teams.flat(), ...rest]).size, n);
          for (const team of teams)
            team.forEach((x, j) => {
              x.played++;
              history[x.id + ":" + team[j ^ 1].id] = 1;
            });
          const counts = people.map((x) => x.played);
          assert.ok(Math.max(...counts) - Math.min(...counts) <= 1);
        }
      }
});
test("deuce and tiebreak need a two-point lead", () => {
  const s = { games: [5, 6], points: [3, 3] };
  point(s, 0);
  assert.deepEqual(s.games, [5, 6]);
  point(s, 0);
  assert.deepEqual(s.games, [6, 6]);
  s.points = [6, 6];
  point(s, 0);
  assert.deepEqual(s.games, [6, 6]);
  point(s, 0);
  assert.deepEqual(s.games, [7, 6]);
  point(s, 1);
  assert.deepEqual(s.points, [0, 0]);
});
