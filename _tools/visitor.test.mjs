import assert from "node:assert/strict";
import test from "node:test";
import { clubs } from "../clubs.js";
globalThis.location = { search: "" };
const { enrich } = await import("../data.js");
const { access, isPast, searchKind, travelCard } =
  await import("../visitor.js");
const venue = (id) => enrich(clubs.find((c) => c.id === id));
test("Start times are checked against Hong Kong time even overseas", () => {
  const now = Date.parse("2027-01-02T16:05:00Z");
  const past = (time) => isPast({ date: "2027-01-03", time }, now);
  assert.equal(past("00:04"), true);
  assert.equal(past("00:05"), true);
  assert.equal(past("00:06"), false);
});
test("Search recognises common needs and leaves place names alone", () => {
  for (const [query, kind] of [
    ["Racket hire", "rental"],
    ["no membership required", "public"],
    ["初学", "beginner"],
    ["平價", "price"],
    ["雨天", "rain"],
    ["ラケット", "rental"],
    ["Alquiler de palas", "rental"],
    ["Sin ser socio", "public"],
    ["Clases", "beginner"],
    ["Lluvia", "rain"],
    ["Barato", "price"],
    ["Ma Wan", ""],
  ])
    assert.equal(searchKind(query), kind);
});
test("Guest conditions distinguish booking from playing with a member", () => {
  assert.match(access(venue("db")), /adult member on court/);
  assert.match(access(venue("sk")), /must book/);
  assert.match(access(venue("mw")), /no .*membership required/i);
});
test("Discovery Bay taxi instructions separate drop-off from final destination", () => {
  const card = travelCard(venue("db"), "Club address", "", "#", "");
  assert.match(card, /愉景灣北廣場/);
  assert.match(card, /Transfer to DB Plaza/);
  assert.match(card, /Club address/);
});
