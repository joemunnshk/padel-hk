import test from "node:test";
import assert from "node:assert/strict";
import { clubs } from "../clubs.js";
globalThis.location = { search: "" };
const { setLocale, enrich } = await import("../data.js");
const { venues, results, sportGuides, venueCard } =
  await import("../sports.js");
const { guides } = await import("../play.js");
const all = clubs.map(enrich);
test("combined directory deduplicates shared venues and covers all 18 districts", () => {
  for (const sport of ["padel", "pickleball", "both"]) {
    const list = results(all, sport);
    assert.equal(list.length, { padel: 6, pickleball: 103, both: 105 }[sport]);
    assert.equal(new Set(list.map((x) => x.id)).size, list.length);
    assert.ok(
      list.every(
        (c) => c.coords.length === 2 && c.coords.every(Number.isFinite),
      ),
    );
  }
  assert.deepEqual(
    results(all, "both", { shared: true }).map((c) => c.id),
    ["mw", "gp", "pm", "db"],
  );
  assert.deepEqual(
    results(all, "both", { shared: true, indoor: true }).map((c) => c.id),
    ["pm"],
  );
});
test("pickleball prices are independent of padel and unknown rates sort last", () => {
  const sorted = results(all, "pickleball", { sort: "Lowest price" });
  assert.deepEqual(
    sorted.slice(0, 10).map((c) => c.pickle.price),
    [0, 0, 0, 0, 0, 0, 450, 480, 600, undefined],
  );
  assert.ok(
    results(all, "pickleball", { q: "觀塘" }).some((c) => c.id === "pod"),
  );
  const mw = sorted.find((c) => c.id === "mw");
  const html = venueCard(mw, "pickleball", () => "");
  assert.doesNotMatch(html, /HK\$100|#club\/mw/);
  assert.match(html, /mawansports.playbypoint.com/);
});
test("coaches, rental guides and shared cards are available in all languages", () => {
  for (const lang of ["en", "zh", "zh-CN", "ja", "es"]) {
    setLocale(lang);
    const list = clubs.map(enrich);
    const { equipment, coaching } = sportGuides(list, guides(list));
    assert.match(equipment, /#tools\/rackets/);
    assert.match(coaching, /Danny Tse/);
    assert.match(coaching, /Rayco Ramsés/);
    for (const c of venues(list))
      assert.doesNotMatch(
        venueCard(c, "both", () => ""),
        /undefined|NaN/,
      );
  }
});

test("public courts show six free sites and use LCSD access rules", () => {
  const list = results(all, "pickleball", { free: true });
  assert.equal(list.length, 6);
  assert.equal(
    new Set(
      venues(all)
        .filter((c) => c.id.startsWith("pb-"))
        .map((c) => c.district),
    ).size,
    18,
  );
  for (const c of list) assert.match(c.pickle.url, /lcsd.gov.hk/);
});

const { opening, rally, won } = await import("../sport-sections.js");
test("pickleball doubles starts with a single server, then two serves on each side", () => {
  const start = opening();
  const turn = rally(start, 1);
  assert.deepEqual(turn, { points: [0, 0], side: 1, server: 1 });
  const point = rally(turn, 1);
  assert.deepEqual(point.points, [0, 1]);
  const second = rally(point, 0);
  assert.equal(second.server, 2);
  assert.deepEqual(rally(second, 0), { points: [0, 1], side: 0, server: 1 });
  assert.deepEqual(start, opening());
});
test("pickleball needs two clear points and freezes at game over", () => {
  const deuce = { points: [10, 10], server: 1, side: 0 };
  const advantage = rally(deuce, 0);
  assert.equal(won(advantage), false);
  const final = rally(advantage, 0);
  assert.equal(won(final), true);
  assert.equal(rally(final, 1), final);
});
test("each pickleball district filters independently, including existing dual-sport clubs", () => {
  for (const c of results(all, "pickleball")) {
    assert.ok(c.district);
    assert.ok(
      results(all, "pickleball", { district: c.district }).every(
        (x) => x.district === c.district,
      ),
    );
  }
  assert.ok(
    results(all, "both", { district: "Tsuen Wan", shared: true }).some(
      (c) => c.id === "mw",
    ),
  );
});
