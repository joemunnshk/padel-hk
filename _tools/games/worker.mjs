import { hkDay, matchesGame, padelGames } from "../../social-games.js";

// Public HK calendar exports only. Never publish organiser details or descriptions.
const groups = [
  "pickleball4funfunfun",
  "fun-positivehongkongxlove-gosocialclub",
  "supper-momento",
];
function instant(line) {
  const m = line.match(
    /^DT(?:START|END)(?:;TZID=Asia\/(?:Shanghai|Hong_Kong))?:(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(\d\d)(Z?)$/,
  );
  if (!m || (!m[7] && !line.includes("TZID"))) return;
  const n = Date.parse(
    m[1] +
      "-" +
      m[2] +
      "-" +
      m[3] +
      "T" +
      m[4] +
      ":" +
      m[5] +
      ":" +
      m[6] +
      (m[7] || "+08:00"),
  );
  if (Number.isFinite(n)) return new Date(n).toISOString();
}
export function parseCalendar(text, group, now) {
  const games = [];
  for (const block of text
    .replace(/\r?\n[ \t]/g, "")
    .split("BEGIN:VEVENT")
    .slice(1)) {
    const lines = block.split("END:VEVENT")[0].split(/\r?\n/);
    const field = (k) =>
      lines.find((v) => v.startsWith(k + ":") || v.startsWith(k + ";")) || "";
    const name = field("SUMMARY").slice(8);
    if (
      !/pickle\s?ball|匹克球|\bpadel\b/i.test(name) ||
      /whats\s?app|wa\.me|cancelled|取消|已滿|額滿|tournament|lessons?|clinic|course|dating|交友|比賽|課程|waitlist|sold out|fully booked|RRULE:/i.test(
        lines.join(" "),
      )
    )
      continue;
    const begins = instant(field("DTSTART")),
      finishes = instant(field("DTEND"));
    const url = field("URL").replace(/^[^:]+:/, "");
    const venue = field("LOCATION")
      .slice(9)
      .replaceAll("\\,", ",")
      .split(",")[0]
      .trim();
    if (
      !(
        Date.parse(begins) > now && Date.parse(finishes) > Date.parse(begins)
      ) ||
      !url.startsWith("https://www.meetup.com/" + group + "/events/") ||
      !/\/events\/[a-zA-Z0-9]+\/?$/.test(url) ||
      !venue ||
      !/Hong Kong|香港/i.test(field("LOCATION")) ||
      /[<>\\@]|\d{8}/.test(venue + name)
    )
      continue;
    games.push({
      name: name.slice(0, 90),
      venue: venue.slice(0, 80),
      url,
      begins,
      finishes,
      start: hkDay(Date.parse(begins)),
      sport: /\bpadel\b/i.test(name) ? "padel" : "pickleball",
      area: "Hong Kong",
      slug: "meetup-" + url.split("/events/")[1].replace("/", ""),
    });
  }
  return games;
}
async function source(group, now) {
  const response = await fetch(
    "https://www.meetup.com/" + group + "/events/ical/",
    {
      signal: AbortSignal.timeout(5500),
      cf: { cacheTtl: 1800, cacheEverything: true },
    },
  );
  if (!response.ok) throw Error("Calendar unavailable");
  const text = await response.text();
  if (!text.includes("END:VCALENDAR")) throw Error("Invalid calendar");
  return parseCalendar(text, group, now);
}
const stamp = (s) =>
  new Date(s).toISOString().slice(0, 19).replace(/[-:]/g, "") + "Z";
const escape = (s) => s.replace(/[\\,;]/g, "\\$&").replace(/[\r\n]/g, " ");
export function calendar(games, now) {
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Rally852//Games//EN",
    "X-WR-CALNAME:Rally852",
    ...games.flatMap((g) => [
      "BEGIN:VEVENT",
      "UID:" + g.slug + "@playpadelhk.com",
      "DTSTAMP:" + stamp(now),
      "DTSTART:" + stamp(g.begins),
      "DTEND:" + stamp(g.finishes),
      "SUMMARY:" + escape(g.name + " · " + g.venue),
      "LOCATION:" + escape(g.venue),
      "URL:" + g.url,
      "DESCRIPTION:Check places and register with the organiser. " + g.url,
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      "TRIGGER:-PT2H",
      "DESCRIPTION:Check your booking",
      "END:VALARM",
      "END:VEVENT",
    ]),
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
export default {
  async fetch(req) {
    const u = new URL(req.url),
      sub = u.pathname === "/games.ics";
    if (!sub && u.pathname !== "/games.json")
      return new Response(null, { status: 404 });
    const now = Date.now();
    const feeds = await Promise.allSettled(
      groups.map((group) => source(group, now)),
    );
    const games = feeds.flatMap((r) => r.value || []);
    const filters = Object.fromEntries(u.searchParams);
    const list = [...padelGames, ...games].filter((g) =>
      matchesGame(g, filters, now),
    );
    return new Response(
      sub
        ? calendar(list, now)
        : JSON.stringify({
            checked: feeds.filter((r) => r.status === "fulfilled").length,
            games,
          }),
      {
        headers: {
          "Content-Type":
            (sub ? "text/calendar" : "application/json") + "; charset=utf-8",
          "Access-Control-Allow-Origin": "*",
          "Cache-Control": "public, max-age=600",
        },
      },
    );
  },
};
