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
    ["es", "No hace falta ser socio", "Ma Wan"],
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

test("Spanish covers the directory, venue bookings and guides", async () => {
  const { spanish } = await import("../es.js");
  const { japanese } = await import("../ja.js");
  for (const key of Object.keys(japanese)) assert.ok(spanish[key], key);
  setLocale("es");
  try {
    for (const club of clubs) {
      assert.notEqual(enrich(club).book, club.book);
    }
    assert.match(reading("guide", pages), /Tu primer partido/);
    assert.match(reading("events", pages), /Inscripción/);
    assert.match(reading("ratings", pages), /primer nivel/);
    assert.match(reading("history", pages), /Acapulco/);
    assert.match(reading("sources", pages), /Fuentes y créditos/);
  } finally {
    setLocale("en");
  }
});

test("recommended order prioritises public access and keeps hourly price order within each tier", async () => {
  const { publicFirst } = await import("../data.js");
  const hourly = (c) => (c.price * 60) / (c.minutes || 60);
  const byPrice = (a, b) => hourly(a) - hourly(b);
  const directory = [...clubs].sort(
    (a, b) => publicFirst(a, b) || byPrice(a, b),
  );
  assert.deepEqual(
    directory.slice(0, 3).map((c) => c.id),
    ["mw", "gp", "db"],
  );
  assert.deepEqual(
    directory
      .sort(byPrice)
      .slice(0, 3)
      .map((c) => c.id),
    ["mw", "db", "gp"],
  );
  setLocale("zh-CN");
  try {
    assert.equal(tr("Group pick"), "团体之选");
  } finally {
    setLocale("en");
  }
});
