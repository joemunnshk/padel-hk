import test from "node:test";
import assert from "node:assert/strict";
import { clubs } from "../clubs.js";
globalThis.location = { search: "" };
const { setLocale, tr, enrich, searchTerms } = await import("../data.js");
const { matches, name } = await import("../transit.js");
const { calculate, breakdown, defaults, goals } = await import("../group.js");
const { guides } = await import("../play.js");
const { reading } = await import("../reading.js");
const { pages } = await import("../pages.js");

test("switching languages updates venue access, journeys and guides in the same session", () => {
  const maWan = clubs.find((c) => c.id === "mw");
  for (const [lang, access, place] of [
    ["zh", "毋須入會", "馬灣"],
    ["zh-CN", "毋须入会", "马湾"],
    ["ja", "入会不要", "Ma Wan"],
    ["en", "No membership required", "Ma Wan"],
  ]) {
    setLocale(lang);
    assert.equal(tr(maWan.access), access);
    assert.equal(name("ma-wan"), place);
    assert.ok(matches("马湾").includes("ma-wan"));
    assert.ok(searchTerms(maWan).includes("马湾"));
    const venues = clubs.map(enrich);
    assert.match(guides(venues).local, new RegExp(access));
    assert.equal(goals.cost === "Lowest group cost", lang === "en");
    if (lang === "ja") {
      assert.match(reading("ratings", pages), /プレー/);
      assert.match(venues.find((c) => c.id === "mw").book, /入場券/);
    }
  }
});
test("unknown travel is excluded and distinct from a known free walk", () => {
  const venues = clubs.map(enrich),
    p = { ...defaults(), date: "2027-01-04", time: "17:30" };
  const mw = venues.find((c) => c.id === "mw");
  const result = (from) => breakdown(mw, p, calculate(venues, p, [], from).mw);
  assert.match(result(""), /Travel excluded/);
  assert.doesNotMatch(result(""), /return fares HK\$0/);
  assert.match(result("ma-wan"), /return fares HK\$0/);
});
