import { label, sportIcon, sportNames } from "./sports.js";
import { t, zh, locale } from "./data.js";
import { hongKongOpen } from "./featured.js";

// Dates and booking windows published by each club on Playbypoint, 31 Dec 2026.
// Only listed sessions, not a recurring rule (Ma Wan skips two January Sundays).
function americanos(venue, url, sessions) {
  return sessions.map(([day, opens]) => {
    const start = "2027-" + day;
    return {
      slug: "hong-kong-americano-" + start,
      name: "El Americano",
      venue,
      url,
      start,
      end: start,
      begins: start + "T15:00:00+08:00",
      finishes: start + "T18:00:00+08:00",
      opens: opens ? "2027-" + opens + "T08:00:00+08:00" : null,
    };
  });
}
// https://www.ppatour-asia.com/pro-tour/ · dates checked 31 Dec 2026
// Registration windows from the event organisers' linked PickleballTournaments pages.
// Keep local offsets for Bangkok, Manila and Gapyeong. The calendar displays HKT.
const registration = {
  "bangkok-open": [
    "2026-12-08T12:00:00+07:00",
    "2027-01-05T12:00:00+07:00",
    "A5E7164B-2F3C-41A8-B469-F1E4EFFDC7EE",
  ],
  "ppa-asia-125-helios-cup": [
    "2026-12-21T12:00:00+08:00",
    "2027-01-20T23:55:00+08:00",
    "ppa-asia-125-helios-cup-2027",
  ],
  "gapyeong-korea-herald-challenge-cup": [
    "2026-12-21T10:00:00+09:00",
    "2027-01-24T23:00:00+09:00",
    "ppa-asia-125-gapyeong-korea-herald-challenge-cup-2027",
  ],
};
const tour = [
  [
    "Bangkok Open",
    "bangkok-open",
    "01-27",
    "01-31",
    () => t("Thailand", "泰國"),
  ],
  [
    "Helios Cup · Manila",
    "ppa-asia-125-helios-cup",
    "02-11",
    "02-14",
    () => label("Philippines", "菲律賓", "菲律宾", "フィリピン", "Filipinas"),
  ],
  [
    "Gapyeong Korea Herald Challenge Cup",
    "gapyeong-korea-herald-challenge-cup",
    "02-19",
    "02-21",
    () => label("South Korea", "韓國", "韩国", "韓国", "Corea del Sur"),
  ],
  [
    "Manila Open",
    "manila-open",
    "02-24",
    "02-28",
    () => label("Philippines", "菲律賓", "菲律宾", "フィリピン", "Filipinas"),
  ],
  [
    "Penang Open",
    "penang-open",
    "03-16",
    "03-20",
    () => label("Malaysia", "馬來西亞", "马来西亚", "マレーシア", "Malasia"),
  ],
  [
    "Ho Chi Minh City Open",
    "ho-chi-minh-city-open",
    "03-31",
    "04-04",
    () => label("Vietnam", "越南", "越南", "ベトナム", "Vietnam"),
  ],
].map(([name, slug, start, end, location]) => ({
  name: "PPA Asia · " + name,
  slug: slug + "-2027",
  url: "https://www.ppatour-asia.com/tournament/2027/" + slug + "-2027/",
  start: "2027-" + start,
  end: "2027-" + end,
  location,
  game: "pickleball",
  opens: registration[slug]?.[0],
  closes: registration[slug]?.[1],
  entry:
    registration[slug] &&
    "https://pickleballtournaments.com/tournaments/" + registration[slug][2],
}));
const nesa = "https://www.hknesa.org/pickleballcompetition";
const novice = "https://www.singaporepickleball.com.sg/novice2027";
const checkEntry = () =>
  label(
    "Check entry",
    "查詢報名",
    "查询报名",
    "受付状況を確認",
    "Consultar inscripción",
  );
export const events = [
  ...[
    [
      "yau-tsim-mong",
      "Yau Tsim Mong Youth Pickleball",
      "United Services Recreation Club",
      "24",
      "04",
      "08:30",
      "17:30",
    ],
    [
      "kwai-tsing",
      "Kwai Tsing Youth Pickleball",
      "Tsing Yi Sports Centre",
      "30",
      "13",
      "09:00",
      "18:00",
    ],
  ].map(([slug, name, venue, day, cutoff, from, to]) => ({
    slug: "hong-kong-" + slug + "-2027",
    name,
    venue,
    game: "pickleball",
    url: nesa,
    entry: nesa,
    start: "2027-01-" + day,
    end: "2027-01-" + day,
    dayDeadline: "2027-01-" + cutoff,
    from,
    to,
  })),
  ...[16, 23].map((day) => ({
    slug: "singapore-novice-2027-" + day,
    name:
      "Swisse Singapore Pickleball Novice · " + (day === 16 ? "1/2" : "2/2"),
    game: "pickleball",
    url: novice,
    location: () =>
      label("Singapore", "新加坡", "新加坡", "シンガポール", "Singapur"),
    start: "2027-01-" + day,
    end: "2027-01-" + (day + 1),
    dayDeadline: "2026-12-25",
  })),

  ...tour,
  hongKongOpen,
  ...americanos(
    "Ma Wan Sports",
    "https://mawansports.playbypoint.com/programs/el-americano-high-bronze-level-copy-8eaed0",
    [
      ["01-03"],
      ["01-10"],
      ["02-07"],
      ["02-14"],
      ["02-21"],
      ["02-28"],
      ["03-07"],
      ["03-14"],
      ["03-21"],
      ["03-28"],
      ["04-04", "01-04"],
      ["04-11", "01-11"],
      ["04-18", "01-18"],
      ["04-25", "01-25"],
      ["05-02", "02-01"],
      ["05-09", "02-08"],
      ["05-16", "02-15"],
      ["05-23", "02-22"],
      ["05-30", "03-01"],
      ["06-06", "03-08"],
      ["06-13", "03-15"],
      ["06-20", "03-22"],
      ["06-27", "03-29"],
    ],
  ),
  ...americanos(
    "GO PARK Sai Sha",
    "https://goparksports.playbypoint.com/programs/el-americano-silver-1-0-to-2-0-",
    [
      ["01-23"],
      ["02-27", "01-28"],
      ["03-27", "02-25"],
      ["04-24", "03-25"],
      ["05-22", "04-22"],
      ["06-26", "05-27"],
    ],
  ),
  {
    slug: "fip-silver-dubai-2027",
    name: "FIP Silver Dubai",
    start: "2027-02-01",
    end: "2027-02-07",
    closes: "2027-01-22T17:00:00+01:00",
  },
  {
    slug: "fip-promises-one-hong-kong-2027",
    name: "FIP Promises One Hong Kong",
    start: "2027-03-08",
    end: "2027-03-14",
    closes: null,
  },
  {
    slug: "fip-beyond-b3-hong-kong-i",
    name: "FIP Beyond B3 Hong Kong I",
    start: "2027-03-22",
    end: "2027-03-28",
    closes: null,
  },
  {
    slug: "fip-beyond-b3-indonesia-2027",
    name: "FIP Beyond B3 Indonesia",
    start: "2027-04-12",
    end: "2027-04-18",
    closes: null,
  },
  {
    slug: "fip-silver-indonesia-2027",
    name: "FIP Silver Indonesia",
    start: "2027-06-14",
    end: "2027-06-20",
    closes: null,
  },
  {
    slug: "fip-beyond-b3-hong-kong-2027",
    name: "FIP Beyond B3 Hong Kong",
    start: "2027-11-08",
    end: "2027-11-14",
    closes: null,
  },
  {
    slug: "fip-bronze-phuket-2027",
    name: "FIP Bronze Phuket",
    start: "2027-11-08",
    end: "2027-11-14",
    closes: null,
  },
  {
    slug: "dubai-p1-2027",
    name: "Dubai P1",
    start: "2027-11-08",
    end: "2027-11-14",
    closes: null,
  },
  {
    slug: "fip-bronze-hong-kong-2027",
    name: "FIP Bronze Hong Kong",
    start: "2027-11-15",
    end: "2027-11-21",
    closes: null,
  },
  {
    slug: "fip-silver-bangkok-2027",
    name: "FIP Silver Bangkok",
    start: "2027-11-15",
    end: "2027-11-21",
    closes: null,
  },
].sort((a, b) => a.start.localeCompare(b.start));
const eventUrl = (e) =>
  e.url || "https://www.padelfip.com/events/" + e.slug + "/";
const format = () =>
  new Intl.DateTimeFormat(zh ? "zh-HK" : locale === "en" ? "en-GB" : locale, {
    day: "numeric",
    month: "short",
    timeZone: "Asia/Hong_Kong",
  });
const country = (e) =>
  e.location
    ? e.location()
    : e.slug.includes("hong-kong")
      ? t("Hong Kong", "香港")
      : e.slug.includes("dubai")
        ? t("UAE", "阿聯酋")
        : e.slug.includes("indonesia")
          ? t("Indonesia", "印尼")
          : t("Thailand", "泰國");
function reminder(e, now) {
  const date = (ms) =>
    new Date(ms).toISOString().slice(0, 10).replaceAll("-", "");
  const stamp = (ms) =>
    new Date(ms).toISOString().split(".")[0].replace(/[-:]/g, "") + "Z";
  const fields = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Rally852//Calendar//EN",
    "BEGIN:VEVENT",
    "UID:" + e.slug + "@padel-hk",
    "DTSTAMP:" + stamp(now),
    "SUMMARY:" + e.name,
    ...(e.venue ? ["LOCATION:" + e.venue] : []),
    e.from
      ? "DTSTART:" + stamp(e.start + "T" + e.from + ":00+08:00")
      : e.begins
        ? "DTSTART:" + stamp(e.begins)
        : "DTSTART;VALUE=DATE:" + date(e.start),
    e.to
      ? "DTEND:" + stamp(e.end + "T" + e.to + ":00+08:00")
      : e.finishes
        ? "DTEND:" + stamp(e.finishes)
        : "DTEND;VALUE=DATE:" + date(Date.parse(e.end) + 86400000),
    "URL:" + eventUrl(e),
    "END:VEVENT",
  ];
  if (e.closes && now < Date.parse(e.closes))
    fields.push(
      "BEGIN:VEVENT",
      "UID:entry-" + e.slug + "@padel-hk",
      "DTSTAMP:" + stamp(now),
      "SUMMARY:Registration closes - " + e.name,
      "DTSTART:" + stamp(e.closes),
      "END:VEVENT",
    );
  return (
    "data:text/calendar;charset=utf-8," +
    encodeURIComponent([...fields, "END:VCALENDAR", ""].join("\r\n"))
  );
}
const junior = () => label("Youth", "青少年", "青少年", "ジュニア", "Juvenil");
function row(event, now) {
  const deadline = event.closes ? Date.parse(event.closes) : null;
  const opens = event.opens && Date.parse(event.opens);
  const pending = opens && now < opens;
  const day = event.dayDeadline;
  const today = new Date(+now + 8 * 3600000).toISOString().slice(0, 10);
  const isClosed = day
    ? today > day
    : now >=
      (deadline ?? Date.parse(event.begins || event.start + "T00:00:00+08:00"));
  const game = event.game || "padel";
  const status = isClosed
    ? t("Closed", "已截止")
    : day === today
      ? checkEntry()
      : !pending && (day || deadline || event.begins)
        ? t("Open now", "接受報名")
        : t("Pending", "尚未開放");
  const dates = format().formatRange(
    new Date(event.start),
    new Date(event.end),
  );
  const cutoff =
    day && !isClosed
      ? format().format(new Date(day))
      : (deadline || pending) && !isClosed
        ? new Intl.DateTimeFormat(
            zh ? "zh-HK" : locale === "en" ? "en-GB" : locale,
            {
              day: "numeric",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
              hourCycle: "h23",
              timeZone: "Asia/Hong_Kong",
            },
          ).format(pending ? opens : deadline)
        : "";
  const info = event.from
    ? `<small>${event.venue} · ${event.from}–${event.to} HKT</small>`
    : event.begins
      ? `<small>${event.venue} · 15:00–18:00 HKT</small><small>NPRP 2.0–3.0 · 18+ · HK$300</small>`
      : event.venue
        ? `<small>${event.venue} · HKCPA</small>`
        : "";
  return `<tr data-game="${game}" data-age="${event === hongKongOpen ? junior() + "|40+" : event.begins ? "18+" : event.from || event.slug.includes("promises") ? junior() : ""}" data-kind="${event.begins ? "El Americano" : t("Tournament", "賽事")}" data-country="${country(event)}" data-status="${status}"><td>${dates}<small><a download="${event.slug}.ics" href="${reminder(event, now)}">${t("+ Calendar", "加入日曆")}</a></small></td><td><small class="eventSport">${sportIcon(game)}${sportNames()[game]}</small><a class="event" href="${eventUrl(event)}">${event.name} <span aria-hidden="true">↗</span></a>${info}</td><td class="${!isClosed && !pending && (day || deadline || event.begins) ? "open" : ""}">${event.entry && !pending && !isClosed ? `<a href="${event.entry}">${status} ↗</a>` : status}${cutoff ? `<small>${pending ? t("Opens ", "開始報名 ") : t("Closes ", "截止 ")}${cutoff}${day ? "" : " HKT"}</small>` : ""}</td></tr>`;
}
export function calendarRows(now = Date.now()) {
  return events.map((e) => row(e, now)).join("");
}
export function calendar(now = Date.now()) {
  return `<h2>${t("2027 calendar", "2027 年賽程")}</h2>
<p class="caption">${t("El Americano is a social competition with rotating partners. Check the organiser’s page for remaining places. FIP dates checked 29 Dec 2026, local events 31 Dec 2026.", "El Americano 是輪換拍檔的友誼賽。請到主辦方網頁查看剩餘名額。國際賽程於2026年12月29日核對，本地賽事於12月31日核對。")}</p>
<div class="eventFilters fields">${[
    [
      "country",
      t("All locations", "全部地區"),
      [...new Set(events.map(country))],
    ],
    [
      "kind",
      t("All formats", "全部賽制"),
      [t("Tournament", "賽事"), "El Americano"],
    ],
    [
      "age",
      label(
        "All ages",
        "所有年齡",
        "所有年龄",
        "年齢指定なし",
        "Cualquier edad",
      ),
      [junior(), "18+", "40+"],
    ],
    [
      "status",
      t("All entries", "全部狀態"),
      [
        t("Open now", "接受報名"),
        t("Pending", "尚未開放"),
        t("Closed", "已截止"),
        checkEntry(),
      ],
    ],
  ]
    .map(
      ([key, title, opts]) =>
        `<label>${title}<select name="${key}"><option value="">${title}</option>${opts.map((s) => `<option>${s}</option>`).join("")}</select></label>`,
    )
    .join(
      "",
    )}<output id="eventCount"></output></div><table class="schedule"><thead><tr><th>${t("Dates", "日期")}</th><th>${t("Tournament", "賽事")}</th><th>${t("Registration", "報名狀態")}</th></tr></thead><tbody>${calendarRows(now)}</tbody></table>`;
}
