import test from "node:test";
import assert from "node:assert/strict";
import { matchesGame, padelGames } from "../social-games.js";
import { calendar, parseCalendar } from "./games/worker.mjs";
const now = Date.parse("2027-01-01T12:00:00+08:00");
const sample = `BEGIN:VCALENDAR
BEGIN:VEVENT
DTSTART;TZID=Asia/Shanghai:20270102T140000
DTEND;TZID=Asia/Shanghai:20270102T160000
SUMMARY:Open Pickleball
LOCATION:Example Hall, Hong Kong
URL;VALUE=URI:https://www.meetup.com/example/events/123/
DESCRIPTION:Join online
END:VEVENT
END:VCALENDAR`;
test("import public games, omit descriptions and remove expired or ineligible listings", () => {
  const parse = (text) => parseCalendar(text, "example", now);
  const [game] = parse(sample);
  assert.equal(game.start, "2027-01-02");
  assert.ok(matchesGame(game, { when: "tomorrow", period: "pm" }, now));
  assert.ok(
    matchesGame(
      game,
      { when: "weekend", date: "2027-01-02", period: "pm" },
      now,
    ),
  );
  assert.ok(!matchesGame(game, { period: "evening" }, now));
  assert.ok(!matchesGame(game, { price: 200 }, now));
  assert.ok(!matchesGame(game, {}, Date.parse(game.begins)));
  for (const reason of [
    "Whats\r\n App",
    "waitlist",
    "Cancelled",
    "已滿",
    "sold out",
  ])
    assert.deepEqual(parse(sample.replace("Join online", reason)), []);
  assert.deepEqual(parse(sample.replace("Hong Kong", "London")), []);
  assert.deepEqual(parse(sample.replace("www.meetup.com", "other.com")), []);
  assert.doesNotMatch(JSON.stringify(game), /Join online/);
});
test("subscription times and alerts refer to scheduled games only", () => {
  const list = padelGames.filter((g) =>
    matchesGame(g, { area: "Ma Wan", period: "pm" }, now),
  );
  const feed = calendar(list, now);
  assert.match(feed, /DTSTART:20270103T070000Z/);
  assert.match(feed, /TRIGGER:-PT2H/);
  assert.doesNotMatch(feed, /GO PARK/);
  assert.equal(list.length, new Set(list.map((g) => g.slug)).size);
});
