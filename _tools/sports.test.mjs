import test from "node:test";
import assert from "node:assert/strict";
import { clubs } from "../clubs.js";
globalThis.location = { search: "" };
const { setLocale, enrich } = await import("../data.js");
const { venues, results, sportGuides, venueCard } =
  await import("../sports.js");
const { guides } = await import("../play.js");
const all = clubs.map(enrich);
test("each sport has six venues and the combined map has nine distinct markers", () => {
  for (const sport of ["padel", "pickleball", "both"]) {
    const list = results(all, sport);
    assert.equal(list.length, sport === "both" ? 9 : 6);
    assert.equal(new Set(list.map((x) => x.id)).size, list.length);
    assert.ok(
      list.every(
        (c) => c.coords.length === 2 && c.coords.every(Number.isFinite),
      ),
    );
  }
  assert.deepEqual(
    results(all, "both", { shared: true }).map((c) => c.id),
    ["mw", "gp", "pm"],
  );
  assert.deepEqual(
    results(all, "both", { shared: true, indoor: true }).map((c) => c.id),
    ["pm"],
  );
});
test("pickleball prices are independent of padel and unknown rates sort last", () => {
  const sorted = results(all, "pickleball", { sort: "Lowest price" });
  assert.deepEqual(
    sorted.map((c) => c.pickle.price),
    [450, 480, 600, undefined, undefined, undefined],
  );
  assert.deepEqual(
    results(all, "pickleball", { q: "觀塘" }).map((c) => c.id),
    ["pod"],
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
