import test from "node:test";
import assert from "node:assert/strict";
import { clubs } from "../clubs.js";
globalThis.location = { search: "" };
const { sessions, home } = await import("../discovery.js");
const { venues, results, sportGuides } = await import("../sports.js");
const { guides } = await import("../play.js");
const { enrich, setLocale } = await import("../data.js");
const { calendarRows } = await import("../events.js");
const now = Date.parse("2027-01-01T23:59:00+08:00");
test("HK dates exclude undated programmes and past starts", () => {
  assert.equal(sessions({ when: "today" }, now).length, 0);
  assert.equal(
    sessions({ when: "tomorrow" }, now + 60000)[0].venue,
    "Ma Wan Sports",
  );
  assert.equal(sessions({ when: "weekend" }, now)[0].start, "2027-01-03");
  assert.equal(
    sessions({ date: "2027-01-03" }, Date.parse("2027-01-03T15:00:00+08:00"))
      .length,
    0,
  );
  assert.equal(
    sessions({ date: "2027-01-03", sport: "pickleball" }, now).length,
    0,
  );
  assert.deepEqual(sessions({ price: 299 }, now).map(e=>e.venue), ["Pickle & Club"]);
  assert.equal(
    sessions(
      {
        area: "Wan Chai",
        sport: "pickleball",
        level: "beginner",
        cover: "indoor",
      },
      now,
    ).length,
    1,
  );
});
test("Both sport pages and access filters remain consistent across translations", () => {
  for (const locale of ["en", "zh", "zh-CN", "ja", "es"]) {
    setLocale(locale);
    const all = clubs.map(enrich),
      data = venues(all).filter((c) => c.pickle);
    assert.equal(data.length, 103);
    const publicOnly = results(all, "pickleball", { publicOnly: true });
    assert.equal(publicOnly.length, 62);
    assert.ok(
      publicOnly.every((c) => c.pickle.access === "No membership required"),
    );
    assert.equal(
      data.filter((c) => c.pickle.access === "Member must book").length,
      5,
    );
    assert.ok(!publicOnly.some((c) => c.id === "db"));
    assert.ok(publicOnly.some((c) => c.id === "gp"));
    const pages = sportGuides(all, guides(all));
    assert.match(pages.rules, /id="score"/);
    assert.doesNotMatch(pages.rules, /id="(names|budget|racket)"/);
    assert.match(pages.equipment, /id="racket"/);
    assert.ok(!pages.tools);
    assert.match(home(), /#join/);
    assert.doesNotMatch(home(), /undefined|NaN/);
    assert.match(calendarRows(now), /data-age="[^"]+\|40\+"/);
  }
});
