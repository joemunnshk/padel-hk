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
  assert.equal(sorted.filter(c => c.pickle.price != null).length, 84);
  assert.equal(sorted.at(-1).pickle.price, undefined);
  const park = sorted.find(c => c.id === "gp").pickle;
  assert.deepEqual([park.price, park.high], [260, 330]);
  assert.deepEqual(
    sorted.slice(0, 8).map((c) => c.pickle.price),
    [0, 0, 0, 0, 0, 0, 20, 32],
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
    assert.match(equipment, /padellabasia/);
    assert.match(equipment, /joola-hk/);
    assert.doesNotMatch(equipment, /#tools|rental/i);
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

const { pickleCost } = await import("../pickle-plan.js");
test("pickleball estimates separate free, unknown and quoted rates", () => {
  const plan = { players: 6, courts: 2, duration: 90 };
  assert.equal(pickleCost("", plan), null);
  assert.equal(pickleCost(undefined, plan, 30), null);
  assert.deepEqual(pickleCost(0, plan, 30), { total: 30, each: 5 });
  assert.deepEqual(pickleCost("200", plan, "60"), { total: 660, each: 110 });
});
test("pickleball access filters only return confirmed public listings", () => {
  const list = results(all, "pickleball", { publicOnly: true });
  assert.ok(list.length >= 18);
  assert.ok(list.every((c) => c.pickle.public));
  assert.equal(
    results(all, "pickleball", { free: true, indoor: true }).length,
    0,
  );
});

test("sport views share cards and never show the other sport on a shared venue", () => {
  setLocale("en");
  const mw = venues(all).find((c) => c.id === "mw");
  for (const sport of ["padel", "pickleball", "both"]) {
    const card = venueCard(mw, sport, () => "");
    assert.match(card, /class="sportVenue"/);
    assert.match(card, /Details & directions/);
    assert.equal(card.includes("#club/mw"), sport !== "pickleball");
    assert.equal(
      card.includes("mawansports.playbypoint.com"),
      sport !== "padel",
    );
    assert.equal(
      card.match(/class="sportLine"/g).length,
      sport === "both" ? 2 : 1,
    );
  }
});

const {
  stationSearch,
  byStation,
  nearestStop,
  validSlot,
  guidePrice,
  sessionCost,
} = await import("../finder.js");
const { stations } = await import("../rail-data.js");
test("MTR searches recognise bilingual station names and retain all venues", () => {
  for (const [key, [en, zh]] of Object.entries(stations)) {
    assert.equal(stationSearch("MTR " + en), key);
    assert.equal(stationSearch("MTR " + zh), key);
  }
  assert.equal(stationSearch("Kwun Tong"), "");
  const stop = stationSearch("MTR Kwun Tong");
  const list = byStation(results(all, "both", {}), stop);
  assert.equal(list.length, 105);
  assert.equal(nearestStop(list[0]).station, stop);
});
test("finder quotes one court for the full session and distinguishes unknown from free", () => {
  setLocale("en");
  const slot = { date: "2027-01-04", time: "17:30", duration: 90 };
  const mw = all.find((c) => c.id === "mw");
  assert.equal(sessionCost(mw, "padel", slot), 250);
  assert.equal(guidePrice(mw, "padel", slot), "≈ HK$250");
  for (const price of [0, 100, null]) {
    const c = { pickle: { price } };
    assert.equal(
      sessionCost(c, "pickleball", slot),
      price === null ? Infinity : price * 1.5,
    );
    assert.equal(
      guidePrice(c, "pickleball", slot),
      price === null ? "Check rate" : price ? "From HK$150" : "Free",
    );
  }
  assert.equal(validSlot("2027-02-30", "17:30", 90), null);
  assert.equal(validSlot("2027-02-20", "23:00", 90), null);
});

test("every venue has a local illustration and shared venues keep the same landmark", async () => {
  const { readFile } = await import("node:fs/promises");
  const art = await readFile(
    new URL("../assets/neighbourhoods.svg", import.meta.url),
    "utf8",
  );
  for (const c of results(all, "both", {})) {
    const card = venueCard(c, "both", () => "");
    const key = card.match(/neighbourhoods\.svg#([a-z0-9-]+)/)?.[1];
    assert.ok(key && art.includes(`<symbol id="${key}"`), c.name);
    if (c.id === "mw") assert.equal(key, "bridge");
    for (const sport of ["padel", "pickleball"])
      if (c[sport])
        assert.ok(
          venueCard(c, sport, () => "").includes("neighbourhoods.svg#" + key),
        );
  }
});
test("suggested times allow travel, round up to the hour and roll over in Hong Kong", async () => {
  const { suggestedStart } = await import("../finder.js");
  const at = (t) => suggestedStart(Date.parse("2026-12-31T" + t + "+08:00"));
  assert.deepEqual(at("17:30"), { date: "2026-12-31", time: "19:00" });
  assert.equal(at("07:00").time, "09:00");
  assert.equal(at("19:00").time, "20:00");
  assert.deepEqual(at("19:01"), { date: "2027-01-01", time: "09:00" });
});

test("All Hong Kong venue cards have distinct scenes", () => {
  const scenes = new Map();
  for (const venue of results(all, "both", {})) {
    const card = venueCard(venue, "both", () => "");
    const key = card.match(/neighbourhoods\.svg#([a-z0-9-]+)/)?.[1];
    assert.ok(key, venue.name);
    assert.ok(
      !scenes.has(key),
      `${venue.name} shares ${key} with ${scenes.get(key)}`,
    );
    scenes.set(key, venue.name);
  }
  assert.equal(scenes.size, 105);
});

test("Search across scripts and allow a typo only on longer words", () => {
  for (const lang of ["en", "zh", "zh-CN", "ja", "es"]) {
    setLocale(lang);
    const ids = (q) => results(all, "both", { q }).map((c) => c.id);
    for (const [a, b] of [
      ["馬灣", "马湾"],
      ["啟德", "启德"],
      ["觀塘", "观塘"],
      ["花園街體育館", "花园街体育馆"],
      ["愉景灣", "愉景湾"],
    ]) {
      assert.ok(ids(a).length, a);
      assert.deepEqual(ids(a), ids(b));
    }
    assert.deepEqual(ids("kwun tongg"), ids("kwun tong"));
    assert.deepEqual(ids("花园街体肓馆"), ids("花园街体育馆"));
    assert.deepEqual(ids("馬彎"), []);
  }
});

test("pickleball quotes charge the booking fee once and flag convertible courts", async () => {
  setLocale("en");
  const { pickleRate } = await import("../pickle-prices.js");
  const courts = results(all, "pickleball");
  const stackd = courts.find(c => c.id === "pb-stackd-pickleball").pickle;
  assert.equal(pickleRate(stackd, 2), "≈ HK$820–900");
  const arenas = courts.filter(c => c.pickle.url.includes("opening_up_arena"));
  assert.equal(arenas.length, 12);
  assert.ok(arenas.every(c => pickleRate(c.pickle) === "≈ HK$51–59"));
});
