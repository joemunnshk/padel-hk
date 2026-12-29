import { arrival, guides, interactive } from "./play.js";
import {
  defaults,
  loadGame,
  saveGame,
  parsePlan,
  groupFields,
  bindGroup,
  calculate,
  breakdown,
  goals,
} from "./group.js";
import {
  origins,
  landmark,
  mapOrigin,
  name as originName,
  journeys,
  summary,
  itinerary,
  picker,
} from "./transit.js";
import { partner } from "./partners.js";
import { today, cover, membership } from "./planner.js";
import { planFields, visit, bindVisit, coach } from "./visit.js";
import { clubs as raw } from "./clubs.js";
import { pages } from "./pages.js";
import {
  enrich,
  t,
  tr,
  zh,
  locale,
  setLocale,
  convert,
  searchTerms,
  amenities,
} from "./data.js";
import { reading } from "./reading.js";
let clubs = raw.map(enrich),
  $ = (s) => document.querySelector(s),
  main = $("main"),
  dialog = $("dialog");
const icon = (n) =>
  `<svg aria-hidden="true"><use href="assets/icons.svg#${n}"/></svg>`;
const external = (label, url) =>
  `<a href="${url}" target="_blank" rel="noopener">${label} ${icon("ArrowUpRight")}</a>`;
let saved = new Set(),
  selected = new Set(),
  state = {},
  page,
  previous,
  weather,
  period = "base";
try {
  saved = new Set(JSON.parse(localStorage.padelHK || "[]"));
} catch {}
let resources = guides(clubs);
Object.assign(pages, resources);
function enhance(page) {
  if (page === "tools") {
    const anchors = ["rules", "scoring", "rotation", "budget", "rackets"];
    const contents = document.createElement("div");
    contents.className = "jump";
    main.querySelectorAll("h2").forEach((h, i) => {
      h.id = "tool-" + anchors[i];
      const a = document.createElement("a");
      a.href = "#tools/" + anchors[i];
      a.textContent = h.textContent;
      contents.append(a);
    });
    $("h1").after(contents);
    interactive(people, plan);
    if (profile.level > 0) {
      $("#racket").selectedIndex = profile.level - 1;
      $("#racket").onchange();
    }
  }

  if (page === "guide") {
    $("h1").insertAdjacentHTML(
      "afterend",
      `<figure class="game"><img src="assets/gp.webp" alt=""><figcaption>${t("Doubles · two players on each side of the net. One court for four players.", "雙打每邊兩人，四人共用一個場。")}</figcaption></figure>`,
    );
    $(".reading").insertAdjacentHTML(
      "beforeend",
      `<h2>${t("Find a coach", "尋找教練")}</h2>${clubs
        .filter((c) => ["mw", "sk", "gp", "tp"].includes(c.id))
        .map((c) => `<p>${c.name} · ${coach(c)}</p>`)
        .join("")}`,
    );
  }
  if (page === "history") $(".reading").classList.add("timeline");
  if (page === "ratings") {
    $("h1 + p").insertAdjacentHTML(
      "afterend",
      `<details class="sail"><summary>${t("Which game should I join?", "我適合哪種場次？")}</summary><p>${t("Tick what you can do consistently. This suggests a practice group. Only your booking platform can assign a rating.", "請選出穩定做到的技巧。以下只建議練習組別，正式評分由平台提供。")}</p>${[t("Serve and return reliably", "穩定發球及接發球"), t("Keep a rally going after the back glass", "球碰後玻璃後能繼續對打"), t("Move to the net with my partner and defend a lob", "與拍檔一同上網並防守高吊球")].map((label) => `<label><input type="checkbox"> ${label}</label>`).join("")}<output></output></details>`,
    );
    const box = $(".sail");
    box.onchange = () => {
      const i = [...box.querySelectorAll("input")].findIndex(
        (el) => !el.checked,
      );
      box.querySelector("output").value =
        i === 0
          ? t("Start with a beginner lesson.", "先參加初學課堂。")
          : i === 1
            ? t(
                "Try a beginner social with glass drills.",
                "試初級友誼場，練習玻璃反彈球。",
              )
            : i === 2
              ? t(
                  "Try an improver group for positioning.",
                  "參加進階站位練習。",
                )
              : t(
                  "Try an intermediate social. Ask the host for a level check.",
                  "試中級友誼場，請主辦人評估級別。",
                );
    };
  }
  if (page === "events") {
    const selectors = [...main.querySelectorAll(".eventFilters select")];
    for (const select of selectors)
      select.onchange = () => {
        const rows = [...main.querySelectorAll(".schedule tbody tr")];
        rows.forEach(
          (row) =>
            (row.hidden = selectors.some(
              (el) => el.value && el.value !== row.dataset[el.name],
            )),
        );
        $("#eventCount").textContent =
          rows.filter((row) => !row.hidden).length + t(" events", " 場賽事");
      };
  }
}
const languages = [...document.querySelectorAll("#language button")];
for (const button of languages) {
  button.onclick = () => {
    if (button.value !== locale) changeLanguage(button.value);
  };
}
const languageOptions = () =>
  languages
    .map(
      ({ value, lang, textContent }) =>
        `<option lang="${lang}" value="${value}" ${locale === value ? "selected" : ""}>${textContent}</option>`,
    )
    .join("");
const switcher = () =>
  `<select class="languages" aria-label="Language">${languageOptions()}</select>`;
function navigation() {
  for (const button of languages)
    button.setAttribute("aria-pressed", button.value === locale);
  document.documentElement.lang = locale === "zh" ? "zh-Hant-HK" : locale;
  document
    .querySelectorAll(".languages")
    .forEach((el) => (el.innerHTML = languageOptions()));
  $("#nav").innerHTML =
    `<a href="#courts">${t("Courts", "球場")}</a><button id="navPlan">${t("Plan a game", "計劃訂場")}</button>
 <details><summary>${t("Learn", "學習")}</summary><div><a href="#guide">${t("First game", "新手指南")}</a><a href="#local">${t("Guides", "指南")}</a><a href="#ratings">${t("Ratings", "級別")}</a><a href="#coaching">${t("Coaching", "教練")}</a></div></details>
 <a href="#events">${t("Competitions", "賽事")}</a><a href="#tools">${t("Tools", "工具")}</a>
 <details><summary>${t("More", "更多")}</summary><div><a href="#pros">${t("Pro players", "職業球手")}</a><a href="#history">${t("History", "歷史")}</a><a href="#sources">${t("Sources & credits", "資料來源")}</a></div></details>`;
  $("#navPlan").onclick = () => {
    menu(false);
    changePlan();
  };
  $(".saved").childNodes[1].textContent = t("Saved", "收藏");
  $("footer span").textContent = t(
    "Independent Hong Kong court guide · Checked 29 Dec 2026",
    "香港板式網球指南 · 2026年12月29日更新",
  );
  $("#browse").textContent = t("Venue guides", "場地指南");
  $("#browse").href = "#local";
  $("footer a:last-child").textContent = t("Sources & credits", "資料來源");
  $(".skip").textContent = t("Skip to content", "跳至內容");
  $("#menu").ariaLabel = t("Menu", "選單");
  document
    .querySelectorAll(".dock>*")
    .forEach(
      (el, i) =>
        (el.textContent = [
          t("Courts", "球場"),
          t("Compare", "比較"),
          t("Saved", "收藏"),
          t("Tools", "工具"),
          t("Guides", "指南"),
        ][i]),
    );
}
document.addEventListener("click", (e) =>
  document.querySelectorAll("nav details").forEach((d) => {
    if (!d.querySelector("summary").contains(e.target)) d.open = false;
  }),
);
const filters = [
  [
    "area",
    "All areas",
    "MapPin",
    [
      "Hong Kong Island",
      "Kowloon",
      "New Territories",
      "Islands",
      ...clubs.map((c) => c.area),
    ],
  ],
  ["type", "Court type", "Sun", ["Indoor", "Outdoor", "Covered"]],
  [
    "access",
    "Membership",
    "Users",
    ["No membership required", "Member must book", "Check with club"],
  ],
  [
    "size",
    "Court size",
    "LayoutGrid",
    ["Full-size confirmed", "Solo practice"],
  ],
  ["facility", "Amenities", "Check", amenities],
  ["sort", "Lowest price", "ArrowUpDown", ["Highest price", "Name A–Z"]],
];
const query = new URLSearchParams(location.search);
let origin = Object.hasOwn(origins, query.get("from")) ? query.get("from") : "",
  routes = {},
  active = false,
  plan = defaults(),
  people = [],
  goal = "cost",
  scores = {},
  view = "grid";
const memory = loadGame();
let profile = {};
try {
  profile = JSON.parse(localStorage.padelProfile || "{}") || {};
} catch {}
const places = () => [
  ["home", t("Home", "住所")],
  ["work", t("Work", "工作地點")],
];
const prefFields =
  () => `<details id="personal"><summary>${t("Group memberships & preferences", "同行會籍及偏好")}</summary>
${places()
  .map(
    ([k, label]) =>
      `<label>${label}<select id="pref-${k}"><option value="">—</option>${Object.keys(
        origins,
      )
        .sort((a, b) => originName(a).localeCompare(originName(b)))
        .map(
          (code) =>
            `<option value="${code}" ${profile[k] === code ? "selected" : ""}>${originName(code)}</option>`,
        )
        .join("")}</select></label>`,
  )
  .join("")}
<label>${t("Level", "程度")}<select id="level">${["—", t("Beginner", "初學"), t("Intermediate", "中級"), t("Advanced", "高級")].map((v, i) => `<option value="${i}" ${profile.level == i ? "selected" : ""}>${v}</option>`).join("")}</select></label>
<small>${t("Someone in our group can book at", "同行球員可預訂以下場地")}</small>
${clubs
  .filter((c) => c.access !== "No membership required")
  .map(
    (c) =>
      `<label class="pass"><input type="checkbox" value="${c.id}" ${profile.passes?.includes?.(c.id) ? "checked" : ""}>${c.name}</label>`,
  )
  .join("")}
<small>${t("Save your usual time, duration, racket rentals and players with this plan. Home and work appear under Travelling from.", "儲存時間、時長、租拍及球員偏好。可在出發地點選擇住所或工作地點。")}</small></details>`;

const linked = query.has("date") ? parsePlan(query) : null;
if (linked) {
  plan = linked;
  active = true;
} else if (
  memory &&
  !query.has("from") &&
  !query.has("period") &&
  !query.has("date") &&
  !query.has("plain")
) {
  plan = memory.plan;
  origin = memory.origin;
  active = true;
}
if (memory && (!linked || query.has("mine"))) {
  people = memory.people.slice(0, plan.players);
  if (Object.hasOwn(goals, memory.goal)) goal = memory.goal;
}
try {
  if (localStorage.padelView === "list") view = "list";
} catch {}
for (const [key, , , values] of filters)
  if (values.includes(query.get(key))) state[key] = query.get(key);
if (origin && !query.has("sort")) state.sort = "Quickest";
if (origin && query.get("sort") === "Quickest") state.sort = "Quickest";
state.q = query.get("q") || "";
state.rain = query.has("rain");

selected = new Set(
  (query.get("compare") || "")
    .split(",")
    .filter((id) => clubs.some((c) => c.id === id)),
);
if (["base", "peak", "weekend"].includes(query.get("period")))
  period = query.get("period");
if (active) {
  if (query.get("mine") === "1" && Object.hasOwn(goals, query.get("goal")))
    goal = query.get("goal");
  if (!query.has("sort") || query.get("sort") === "group") state.sort = "group";
}
function refreshScores() {
  scores = active ? calculate(clubs, plan, people, origin) : {};
}
function groupPrice(c, full = false) {
  return breakdown(c, plan, scores[c.id], full);
}
// A booking is only marked confirmed by the organiser, never inferred from a quote.
const bookingKey = (c) =>
  JSON.stringify([c.id, plan.date, plan.time, plan.duration, plan.courts]);
let booked =
  linked && query.get("booked") === "1"
    ? bookingKey({ id: query.get("invite") })
    : null;
const statusFor = (c) =>
  booked === bookingKey(c)
    ? t("Booked · confirmed by organiser", "主辦人已確認訂場")
    : t("Proposed game · booking pending", "邀請打球 · 尚待訂場");
function invite(c) {
  const u = new URL("courts/" + c.slug + "/", location.href);
  u.searchParams.set("lang", locale);
  if (active) {
    u.searchParams.set("invite", c.id);
    if (booked === bookingKey(c)) u.searchParams.set("booked", "1");
    for (const [k, v] of Object.entries(plan)) u.searchParams.set(k, v);
  } else u.searchParams.set("plain", "1");
  const msg = [
    active ? statusFor(c) : "",
    c.name,
    active ? gameLine(c) : "",
    c.address,
    u.href,
  ]
    .filter(Boolean)
    .join("\n");
  return external(
    t("Invite on WhatsApp", "WhatsApp 邀請"),
    "https://wa.me/?text=" + encodeURIComponent(msg),
  );
}
function gameLine(c) {
  const r = scores[c.id];
  return (
    prettyDate(plan.date) +
    " · " +
    plan.time +
    " HKT · " +
    plan.duration +
    " min · " +
    plan.players +
    t(" players", " 人") +
    " · " +
    plan.courts +
    (plan.courts === 1 ? t(" court", " 個球場") : t(" courts", " 個球場")) +
    (r?.session != null
      ? " · " +
        (r.from ? t("From ", "低至 ") : "≈ ") +
        "HK$" +
        (r.session / plan.players).toFixed(2) +
        " " +
        t("each before travel", "每人，未計交通")
      : t(" · Check price", " · 請確認收費"))
  );
}
function invitation(c) {
  if (!active)
    return query.get("invite") === c.id && !linked
      ? `<p>${t("This invitation has expired or is invalid. Choose another time.", "邀請已過期或無效，請另選時間。")}</p>`
      : "";
  const start = Date.parse(plan.date + "T" + plan.time + ":00+08:00");
  const stamp = (n) =>
    new Date(n).toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  const past = start < Date.now();
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Padel HK//Game//EN",
    "BEGIN:VEVENT",
    "UID:" + c.id + stamp(start) + "@padel-hk",
    "DTSTAMP:" + stamp(Date.now()),
    "DTSTART:" + stamp(start),
    "DTEND:" + stamp(start + 60000 * plan.duration),
    booked === bookingKey(c) ? "STATUS:CONFIRMED" : "STATUS:TENTATIVE",
    "SUMMARY:Padel · " + c.name,
    "LOCATION:" + c.address.replaceAll(",", "\\,"),
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
  return `<section class="gameInvite"><b>${past ? t("This start time has passed", "開始時間已過") : statusFor(c)}</b><p>${gameLine(c)}</p>${past ? "" : `<a href="data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}" download="padel.ics">${t("+ Calendar", "加入日曆")}</a> · `}<button id="editGame">${t("Edit plan", "修改計劃")}</button>${past ? "" : `<label><input id="booked" type="checkbox" ${booked === bookingKey(c) ? "checked" : ""}> ${t("Court already booked", "已完成訂場")}</label>`}</section>`;
}
function sync() {
  const url = new URL(location.href);
  if (
    !active ||
    !linked ||
    bookingKey({ id: "" }) !==
      JSON.stringify([
        "",
        linked.date,
        linked.time,
        linked.duration,
        linked.courts,
      ])
  ) {
    url.searchParams.delete("booked");
    url.searchParams.delete("invite");
  }
  for (const key of [...filters.map((f) => f[0]), "q", "rain"])
    url.searchParams.delete(key);
  for (const [k, v] of Object.entries({
    ...state,
    sort: state.sort || (origin ? "price" : ""),
    period: period === "base" ? "" : period,
    map: false,
    mine: active ? 1 : "",
    goal: active ? goal : "",
    plain: !active && memory ? 1 : "",
    from: origin,
    compare: [...selected].join(","),
  })) {
    if (v) url.searchParams.set(k, v);
    else url.searchParams.delete(k);
  }
  for (const [k, v] of Object.entries(plan))
    if (active) url.searchParams.set(k, v);
    else url.searchParams.delete(k);
  history.replaceState(history.state, "", url);
}
function sheet(title, html) {
  dialog.ontouchstart = dialog.ontouchend = null;
  dialog.classList.add("compare", "sheet");
  dialog.innerHTML =
    closeBtn() + `<div class="body"><h2 id="venue">${title}</h2>${html}</div>`;
  dialog.showModal();
  dialog.scrollTop = 0;
  $(".close").onclick = close;
}
function changePlan(c) {
  sheet(
    t("Plan a game", "計劃訂場"),
    planFields(plan, groupFields(plan, people, origin, goal) + prefFields()),
  );

  const roster = bindGroup($("#plan"), people);
  const f = $("#plan").elements;
  const instant = new Date(Date.now() + 8 * 3600000);
  const slot = Math.max(
    420,
    Math.ceil((instant.getUTCHours() * 60 + instant.getUTCMinutes() + 1) / 30) *
      30,
  );
  $("#now").disabled = slot > 1380;
  $("#now").onclick = () => {
    f.date.value = today();
    f.time.value =
      String(Math.floor(slot / 60)).padStart(2, "0") +
      ":" +
      (slot % 60 ? "30" : "00");
  };
  $("#weekend").onclick = () => {
    const d = new Date(instant);
    d.setUTCDate(
      d.getUTCDate() + 6 - d.getUTCDay() + (d.getUTCDay() === 6 ? 7 : 0),
    );
    f.date.value = d.toISOString().slice(0, 10);
  };
  $("#forget").onclick = () => {
    if (
      !confirm(
        t(
          "Clear saved players, places and memberships on this device?",
          "清除此裝置的球員、地點及會籍？",
        ),
      )
    )
      return;
    if (!saveGame(null)) {
      alert(t("Cannot clear browser storage", "無法清除儲存"));
      return;
    }
    try {
      localStorage.removeItem("padelProfile");
    } catch {}
    profile = {};
    booked = null;
    plan = defaults();
    people = [];
    goal = "cost";
    origin = "";
    state.sort = "";
    active = false;
    dialog.close();
    dialog.classList.remove("compare", "sheet");
    if ($("#grid")) directory();
    else if (!c) {
      history.pushState(null, "", "#courts");
      route();
    } else sync();
    if (c) detail(c);
  };

  $("#plan").onsubmit = (e) => {
    e.preventDefault();
    const next = parsePlan(new URLSearchParams(new FormData(e.currentTarget)));
    if (!next) {
      alert(t("Check the date and player count.", "請確認日期及人數。"));
      return;
    }
    plan = next;
    active = true;
    people = roster();
    profile = {
      home: $("#pref-home").value,
      work: $("#pref-work").value,
      level: $("#level").value,
      passes: [...document.querySelectorAll(".pass input:checked")].map(
        (x) => x.value,
      ),
    };
    try {
      localStorage.padelProfile = JSON.stringify(profile);
    } catch {}
    if (!origin && profile.home) origin = profile.home;

    goal = $("#goal").value;
    state.sort = "group";
    if (!saveGame({ plan, origin, people, goal }))
      alert(t("This browser could not save your plan.", "無法儲存計劃。"));
    refreshScores();
    dialog.close();
    dialog.classList.remove("compare", "sheet");
    if ($("#grid")) directory();
    else if (!c) {
      history.pushState(null, "", "#courts");
      route();
    } else sync();
    if (c) {
      detail(c);
      $(".sail")?.scrollIntoView({ block: "center" });
    }
  };
}
const select = ([key, title, ico, values]) =>
  `<label class="select">${icon(ico)}<select aria-label="${tr(key === "sort" ? "Sort by" : title)}" name="${key}"><option value="">${tr(title)}</option>${values.map((v) => `<option value="${v}" ${state[key] === v ? "selected" : ""}>${tr(v)}</option>`).join("")}</select>${icon("ChevronDown")}</label>`;
const heart = (c) =>
  `<button class="heart" aria-label="${t("Save", "收藏")} ${c.name}" data-save="${c.id}" aria-pressed="${saved.has(c.id)}">${icon("Heart")}</button>`;
const hourly = (c, key = period) =>
  key === "base" ? (c.price * 60) / (c.minutes || 60) : c[key];
const money = (c, key = period) =>
  hourly(c, key) ? "HK$" + hourly(c, key) : t("Check rate", "請查詢");
const memberRate = (c) =>
  c.access === "Member must book" ? t("Member rate · ", "會員價 · ") : "";
const rate = (c) =>
  hourly(c)
    ? `${memberRate(c)}${period === "base" ? t("From ", "低至 ") : ""}<b>${money(c)}</b> ${t("per court per hour", "每場每小時")}`
    : t("Check the booking price", "查看預訂實價");
const timeLabels = () => ({
  base: t("Off-peak / from", "非繁忙／起價"),
  peak: t("Weekday peak", "平日繁忙"),
  weekend: t("Weekend / holidays", "週末／假期"),
});
let periods = timeLabels();
const windows = {
  mw: ["08:00–18:00", "18:00–22:00"],
  db: ["07:00–17:00", "17:00–22:00"],
  pm: ["08:00–17:00", "17:00–00:00"],
};
function band(c, key = period) {
  const hours = windows[c.id];
  if (hours) {
    if (key === "weekend")
      return t("All day · weekends & public holidays", "週末及公眾假期全日");
    return (
      (key === "base"
        ? t("Off-peak · ", "非繁忙 · ")
        : t("Peak · ", "繁忙 · ")) +
      t("Mon–Fri ", "星期一至五 ") +
      hours[key === "base" ? 0 : 1] +
      t(" · except holidays", "（公眾假期除外）")
    );
  }
  if (c.id === "gp")
    return t(
      "Guide estimate · check times in Playbypoint",
      "參考收費，時段請見 Playbypoint",
    );
  return key === "base"
    ? t("Starting price · no time band published", "起價，未列明適用時段")
    : t(
        "Choose a date on PADEL+ for the exact fee",
        "請在 PADEL+ 選擇日期查看實價",
      );
}
function tariff(c) {
  if (!windows[c.id])
    return `<p>${c.id === "gp" ? t("Public sources don’t establish GO PARK’s exact rates or peak hours. Its HK$350 off-peak voucher is not a published court fee.", "公開資料未能確認 GO PARK 的確實場租及繁忙時段。HK$350 是非繁忙時段使用券的面值。") : t("PADEL+ publishes starting prices only. We couldn’t verify peak hours or weekend and holiday rates from public sources.", "PADEL+ 只公布起價，公開資料未能確認繁忙時段、週末及公眾假期收費。")}</p>`;
  return `<dl class="tariff">${Object.keys(periods)
    .map((k) => `<div><dt>${band(c, k)}</dt><dd>${money(c, k)}</dd></div>`)
    .join("")}</dl>`;
}

const checked = () => t("Rates checked 29 Dec 2026", "2026年12月29日核對收費");
const directions = (c) =>
  "https://www.google.com/maps/dir/?api=1&destination=" +
  encodeURIComponent(raw.find((r) => r.id === c.id).address + ", Hong Kong");
const transport = (c) =>
  directions(c) +
  (origin ? "&origin=" + encodeURIComponent(mapOrigin(origin)) : "");
const airBooking =
  "https://www.pickandmatch.hk/booking?venue=airside&step=basic-info&source=venue-page";
const slots = (c) =>
  external(
    c.id === "db"
      ? t("Call for times", "致電查詢")
      : t("Check availability", "查詢空檔"),
    c.id === "db" ? "tel:+852" + c.phone : c.id === "pm" ? airBooking : c.url,
  );
const dims = (c) =>
  c.size.includes("full-size")
    ? t("Standard doubles · 20 × 10 m", "標準雙打場 20 × 10 米")
    : t("Dimensions unconfirmed", "尺寸待確認");
const features = (c) =>
  c.features.map((i) => tr(amenities[i])).join(" · ") ||
  t("Ask the club", "請向場地查詢");
const note = (c) =>
  [tr(c.priceNote), c.minutes ? t("90-minute booking", "每節90分鐘") : null]
    .filter(Boolean)
    .join(" · ");
const opening = (c) =>
  c.id === "mw"
    ? t("Open daily 8am–10pm", "每日開放 08:00–22:00")
    : t("Hours ", "開放時間 ") + c.hours;
function maWanRates(c) {
  const labels = {
    base: t("Off-peak · weekdays before 6pm", "非繁忙 · 平日 18:00 前"),
    peak: t("Peak · weekdays from 6pm", "繁忙 · 平日 18:00 起"),
    weekend: t(
      "Peak · weekends & holidays all day",
      "繁忙 · 週末及公眾假期全日",
    ),
  };
  return `<div class="mwRates"><small>${t("Opening offer · per court per hour", "開幕優惠 · 每場每小時")}</small>${Object.entries(
    labels,
  )
    .map(
      ([k, label]) =>
        `<div class="${k === period ? "activeRate" : ""}"><span>${label}</span><b>${money(c, k)}</b></div>`,
    )
    .join("")}</div>`;
}
const prettyDate = (date) =>
  new Intl.DateTimeFormat(
    locale === "zh" ? "zh-HK" : locale === "en" ? "en-GB" : locale,
    { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" },
  ).format(new Date(date + "T00:00Z"));
const accessLine = (c) =>
  `<strong class="access ${c.access === "No membership required" ? "public" : ""}">${tr(c.access)}${profile.passes?.includes?.(c.id) ? t(" · Group access", " · 同行會員") : c.id === "sk" ? " · HK$500/" + t("yr", "年") : c.id === "tp" ? " · HK$800/" + t("yr", "年") : ""}</strong>`;
const canBook = (c) =>
  c.access === "No membership required" || !!profile.passes?.includes?.(c.id);
function picks(list) {
  const eligible = list.filter(
    (c) => canBook(c) && Number.isFinite(scores[c.id].cost),
  );
  const full = eligible.filter((c) => !scores[c.id].missing);
  const candidates = full.length ? full : eligible;
  if (!candidates.length)
    return `<p>${t("No accessible court fits this plan. Change the time, court count or group memberships.", "未找到合適場地，請更改時間、場數或同行會籍。")}</p>`;
  const winners = new Map();
  for (const [k, label] of full.length
    ? [
        ["balance", t("Best balance", "最佳平衡")],
        ["cost", t("Lowest cost", "最低費用")],
        ["fair", t("Fairest trip", "最遠一程最短")],
      ]
    : [["session", t("Lowest session cost", "最低場費")]]) {
    const c = candidates.reduce((a, b) =>
      scores[b.id][k] < scores[a.id][k] ? b : a,
    );
    winners.set(c, [...(winners.get(c) || []), label]);
  }
  return `<small>${t("Group picks · public courts and your group’s passes · estimated", "推薦場地 · 公開場及同行會籍 · 估算")}${!full.length ? t(" · Travel excluded", " · 未計交通") : ""}</small><div>${[
    ...winners,
  ]
    .map(([c, labels]) => {
      const r = scores[c.id];
      return `<a href="#club/${c.id}"><small>${labels.join(" · ")}</small><b>${c.name}</b> · ${r.from ? t("From ", "低至 ") : "≈ "}HK$${((full.length ? r.cost : r.session) / plan.players).toFixed(2)} ${t("each", "每人")}${full.length ? " · " + t("longest ", "最遠 ") + r.max + " min" : ""}</a>`;
    })
    .join("")}</div>`;
}
function cardPrice(c) {
  const n = hourly(c);
  if (active) return memberRate(c) + groupPrice(c);
  return `${n && !windows[c.id] && period === "base" ? t("From ", "低至 ") : ""}<b>${money(c)}</b> ${n ? t("per court per hour", "每場每小時") : ""}${n ? `<small>HK$${Number.isInteger(n / 4) ? n / 4 : (n / 4).toFixed(2)} ${t("each · 4 players", "每人 · 四人")}${c.minutes ? " · HK$480 / 90 min" : ""}</small>` : ""}<small>${band(c)}${c.id === "mw" ? t(" · Opening offer", " · 開幕優惠") : c.minutes ? t(" · 90 min required", " · 須訂90分鐘") : ""}</small>`;
}
const card = (
  c,
) => `<article><a href="#club/${c.id}"><div class="photo"><img src="assets/${c.id}.webp" alt="" width="960" height="560"><span>${tr(c.type)}</span></div>
<div class="copy"><small>${icon("MapPin")}${tr(c.area)} · ${tr(c.region)}</small><h3>${c.name} ${icon("ArrowUpRight")}</h3>${accessLine(c)}${origin ? `<strong class="commute">${summary(routes[c.id])}</strong>` : ""}<div class="cost">${cardPrice(c)}</div><small class="hours">${icon("Clock")}${opening(c)} · ${tr(c.size)}</small><small>${tr(c.type)} · ${c.id === "mw" ? t("Racket HK$50", "租拍 HK$50") : c.id === "sk" ? t("Racket HK$30 · verify", "租拍 HK$30 · 請確認") : t("Ask about rental", "租拍請查詢")}</small>${state.rain ? `<small>${cover(c)}</small>` : ""}</div></a>${heart(c)}<div class="pair"><button data-pick="${c.id}" aria-pressed="${selected.has(c.id)}">${selected.has(c.id) ? "✓ " : "+ "}${t("Compare", "比較")}</button>${slots(c)}</div></article>`;
const normal = (s) => s.toLowerCase().replace(/[’'\s+.-]/g, "");
function render() {
  refreshScores();
  $("#grid").classList.toggle("listMode", view === "list");
  $("#view").textContent =
    view === "list" ? t("Grid", "網格") : t("List", "列表");
  $("#view").setAttribute("aria-pressed", view === "list");

  sync();
  $("#quickAccess").setAttribute(
    "aria-pressed",
    state.access === "No membership required",
  );
  $("#rain").setAttribute("aria-pressed", !!state.rain);
  routes = origin ? journeys(origin, active ? plan : null) : {};
  $("#near").setAttribute("aria-pressed", !!origin);
  $("#near").textContent = origin
    ? (locale === "ja" ? "出発地 · " : t("From ", "由 ")) + originName(origin)
    : t("From", "出發地點");
  const sorting = $("[name=sort]");
  if (origin && !sorting.querySelector("[value=Quickest]"))
    sorting.add(new Option(t("Quickest", "最快"), "Quickest"), 0);
  if (active && !sorting.querySelector("[value=group]"))
    sorting.add(new Option(goals[goal], "group"), 0);
  if (!active) sorting.querySelector("[value=group]")?.remove();
  sorting.value = state.sort || "";
  $("#chips").innerHTML = filters
    .filter(([k]) => state[k] && k !== "sort")
    .map(([k]) => `<button data-off="${k}">${tr(state[k])} ×</button>`)
    .join("");
  $("#chips").onclick = (e) => {
    if (e.target.dataset.off) {
      delete state[e.target.dataset.off];
      directory();
    }
  };
  $("#filter").textContent =
    t("Filters", "篩選") +
    (["area", "type", "size", "facility"].filter((k) => state[k]).length || "")
      .toString()
      .replace(/([1-4])/, " ($1)");
  $("#editPlayers").textContent = active
    ? plan.players + t(" players", " 人")
    : t("Players", "球員");
  $("#trip").textContent = active
    ? prettyDate(plan.date) + " · " + plan.time
    : t("When", "日期時間");
  $("#trip").setAttribute("aria-pressed", active);
  $("#tripNote").hidden = !active && !origin;
  $("#tripNote").textContent = [
    active &&
      plan.courts +
        t(plan.courts === 1 ? " court · " : " courts · ", " 個球場 · ") +
        plan.duration +
        " min · " +
        Math.max(
          0,
          plan.players -
            4 * Math.min(plan.courts, Math.floor(plan.players / 4)),
        ) +
        t(" resting in doubles.", " 人輪休。"),
    active &&
      scores.mw.missing > 0 &&
      t(
        "Some return fares excluded. Add starting points in your plan.",
        "部分車費未計，請加入出發地點。",
      ),
    active &&
      t(
        "Estimated session costs · annual fees excluded. Select an hourly tab to exit.",
        "估算全節費用，不含年費。選取時段返回每小時收費。",
      ),
    origin &&
      t(
        "Estimated travel includes walking and typical waits. Adult one-way fares. Check service times before leaving.",
        "預計時間包括候車及步行。成人單程票價，出發前請確認班次。",
      ),
    landmark(origin) && t("Starting point · ", "出發點 · ") + landmark(origin),
    origin === "RAC" &&
      t(
        "Racecourse opens for selected events only.",
        "馬場站只於指定活動日開放。",
      ),
    ["LOW", "LMC"].includes(origin) &&
      t("Border station access restrictions apply.", "過境車站設有進出限制。"),
  ]
    .filter(Boolean)
    .join(" ");

  const { area, type, access, size, facility, q, sort } = state;
  let list = clubs.filter(
    (c) =>
      (page !== "saved" || saved.has(c.id)) &&
      (!state.rain || ["pm", "tp", "gp", "mw"].includes(c.id)) &&
      (!area || [c.area, c.region].includes(area)) &&
      (!type || c.type.toLowerCase().includes(type.toLowerCase())) &&
      (!access || c.access === access) &&
      (!size ||
        c.size.includes(size.startsWith("Solo") ? "solo" : "full-size")) &&
      (!facility || c.features.includes(amenities.indexOf(facility))) &&
      (!q ||
        normal(
          [
            c.name,
            c.area,
            tr(c.area),
            c.region,
            "padel 板式網球",
            c.type,
            tr(c.type),
            c.region === "Hong Kong Island" ? "HK Island" : "",
            searchTerms(raw.find((x) => x.id === c.id)),
            c.address,
            c.transit,
          ].join(" "),
        ).includes(normal(q.replace(/\bpadel\b/gi, "")))),
  );
  list.sort((a, b) => {
    if (active && sort === "group") {
      const x = scores[a.id],
        y = scores[b.id];
      return (
        Number(!isFinite(x.cost)) - Number(!isFinite(y.cost)) ||
        Number(!canBook(a)) - Number(!canBook(b)) ||
        x.missing - y.missing ||
        (goal === "cost" && x.missing
          ? x.session - y.session
          : x[goal] - y[goal]) ||
        x.cost - y.cost
      );
    }
    return origin && sort === "Quickest"
      ? routes[a.id].min - routes[b.id].min
      : sort === "Name A–Z"
        ? a.name.localeCompare(b.name)
        : Number(!price(a)) - Number(!price(b)) ||
          (price(a) - price(b)) * (sort === "Highest price" ? -1 : 1);
  });
  $("#count").textContent = zh
    ? list.length + " 個場地"
    : locale === "ja"
      ? list.length + " 施設"
      : list.length + " venue" + (list.length === 1 ? "" : "s");
  $("#all").disabled = list.length < 2;
  $("#dockCompare").disabled = list.length < 2 && selected.size < 2;
  $("#accessNote").hidden = access !== "No membership required";
  $("#reset").hidden =
    !Object.values(state).some(Boolean) && !origin && !active;
  $("#picks").innerHTML = active && list.length ? picks(list) : "";
  $("#grid").innerHTML =
    list.map(card).join("") ||
    `<section class="empty">${page === "saved" && !saved.size ? t("Tap a heart to save a court.", "按心形圖示收藏球場。") : t("No matches. Clear filters or try another area.", "沒有相符場地，請清除篩選或搜尋其他地區。")}</section>`;
  document.querySelectorAll("[data-pick]").forEach((b) => {
    b.disabled =
      selected.size === clubs.length && !selected.has(b.dataset.pick);
    b.onclick = () => {
      const id = b.dataset.pick;
      selected.has(id) ? selected.delete(id) : selected.add(id);
      refreshChoices();
      render();
      $('[data-pick="' + id + '"]').focus({ preventScroll: true });
    };
  });

  paintWeather();
}
function price(c) {
  if (!active) return hourly(c);
  return scores[c.id]?.session;
}
function refreshChoices() {
  $("#choices").hidden = !selected.size;
  $("#choices").innerHTML =
    `<button id="compare" ${selected.size < 2 ? "disabled" : ""}>${selected.size === 1 ? t("Select one more", "請再選一個") : t("Compare", "比較") + " (" + selected.size + "/6)"}</button><button id="clear">${t("Clear", "清除")}</button>`;
  $("#clear").onclick = () => {
    selected.clear();
    refreshChoices();
    render();
  };
  $("#compare").onclick = compare;
}
const closeBtn = () =>
  `${switcher()}<button class="close" aria-label="${t("Close details", "關閉")}" autofocus>${icon("X")}</button>`;
function compare() {
  const list = [...selected]
    .map((id) => clubs.find((c) => c.id === id))
    .filter(Boolean);
  const rows = [
    [
      t("Hourly rate", "每小時收費"),
      (c) =>
        money(c) + (c.minutes ? t(" · 90 min required", " · 須訂90分鐘") : ""),
    ],
    [t("Membership", "會籍"), accessLine],
    [t("Opening hours", "開放時間"), opening],
    [t("Court type", "場地"), (c) => tr(c.type) + " · " + tr(c.size)],
    ...(origin ? [[originName(origin), (c) => summary(routes[c.id])]] : []),
    ...(active
      ? [
          [
            prettyDate(plan.date) +
              " " +
              plan.time +
              " · " +
              plan.duration +
              " min",
            (c) => groupPrice(c, true),
          ],
        ]
      : []),
    ...(origin ? [[originName(origin), (c) => itinerary(routes[c.id])]] : []),
    [t("Rain cover", "遮雨設施"), cover],
    [t("Membership cost", "會費"), membership],
    [
      t("Transit times", "交通時間"),
      (c) =>
        external(
          t("Google Maps", "Google 地圖"),
          transport(c) + "&travelmode=transit",
        ),
    ],

    ...Object.entries(periods).map(([k, label]) => [
      label,
      (c) => money(c, k) + "<small>" + band(c, k) + "</small>",
    ]),
    [t("Rate notes", "收費備註"), note],

    [t("Size", "大小"), dims],
    [t("Transit", "交通"), (c) => c.transit],
    [t("Facilities", "設施"), features],
    [t("Equipment", "器材"), (c) => c.gear],

    [t("Booking", "預約"), slots],
  ];
  dialog.ontouchstart = dialog.ontouchend = null;
  dialog.classList.add("compare");
  dialog.innerHTML = `${closeBtn()}<div class="body"><h2 id="venue">${t("Compare courts", "比較球場")}</h2><p>${t("HK$ per court per hour · peak times vary by venue", "每場每小時港幣收費，繁忙時段因場地而異")}</p><button id="share" class="primary">${t("Copy comparison link", "複製比較連結")}</button> <button id="expandCompare" aria-expanded="false">${t("More details", "更多資料")}</button><small class="swipe">${t("Swipe to compare venues →", "左右滑動比較場地 →")}</small><div class="scroll"><table><thead><tr><th></th>${list.map((c) => `<th><a href="#club/${c.id}">${c.name}</a></th>`).join("")}</tr></thead><tbody>${rows.map(([label, value], i) => `<tr class="${i >= 4 + Number(!!origin) + Number(active) ? "extra" : ""}"><th>${label}</th>${list.map((c) => `<td data-name="${c.name}">${value(c) || "—"}</td>`).join("")}</tr>`).join("")}</tbody></table></div></div>`;
  dialog.showModal();
  $("#expandCompare").onclick = (e) => {
    const on = dialog.querySelector("table").classList.toggle("expanded");
    e.currentTarget.setAttribute("aria-expanded", on);
    e.currentTarget.textContent = on
      ? t("Show less", "收起")
      : t("More details", "更多資料");
  };
  $("#share").onclick = async (e) => {
    const u = new URL(location.href);
    u.hash = "compare";
    u.searchParams.delete("mine");
    u.searchParams.delete("invite");
    u.searchParams.delete("booked");
    u.searchParams.delete("from");
    u.searchParams.delete("goal");
    u.searchParams.set("plain", "1");
    u.searchParams.delete("q");
    try {
      await navigator.clipboard.writeText(u.href);
      $("#share").textContent = t("Copied", "已複製");
    } catch {
      prompt(t("Copy this link", "複製此連結"), u.href);
    }
  };
  $(".close").onclick = close;
}
const desktop = matchMedia("(min-width:951px)");
function arrange() {
  if (!$("#grid")) return;
  const buttons = [$("#quickAccess"), $("#rain")];
  if (desktop.matches) $("#filter").after(...buttons);
  else $("#editPlayers").after(...buttons);
}
desktop.addEventListener("change", arrange);
function directory() {
  main.innerHTML = `${page === "saved" ? '<div class="wrap"><h1>' + t("Saved courts", "收藏球場") + "</h1></div>" : `<section class="hero"><div class="wrap"><h1>${t("Padel courts<br>in Hong Kong", "香港板式網球<br>場地指南")}</h1><form role="search">${icon("Search")}<input type="search" aria-label="${t("Search by venue or area", "搜尋球場或地區")}" placeholder="${t("Search by venue or area", "搜尋球場或地區")}"><button aria-label="${t("Show results", "顯示結果")}">${icon("ArrowRight")}</button></form></div></section>`}
<section class="wrap listing"><div class="switch"><div class="tabs">${Object.entries(
    periods,
  )
    .map(
      ([k, v]) =>
        `<button data-time="${k}" aria-pressed="${!active && period === k}">${v}</button>`,
    )
    .join(
      "",
    )}</div><div class="results"><h2 id="count" aria-live="polite"></h2><button id="reset">${t("Clear filters", "清除篩選")}</button><button id="view"></button><button id="all">${t("Compare all", "全部比較")}</button><button id="weather" aria-controls="conditions" aria-expanded="false">${icon("CloudSun")}${t("Weather", "天氣")}</button></div><button id="trip"></button><button id="near"></button><button id="editPlayers">${t("Players", "球員")}</button><button id="quickAccess">${tr("No membership required")}</button><button id="rain">${t("Rain cover", "遮雨")}</button></div>
<p id="tripNote" class="caption" hidden></p><div class="tools"><button id="filter"></button>${filters.map(select).join("")}<details class="pricingHelp"><summary>${t("Peak hours", "繁忙時段")}</summary><p>${t("Peak hours start at 17:00 at AIRSIDE and Discovery Bay, and 18:00 at Ma Wan. All three charge peak rates all day on weekends and public holidays.", "AIRSIDE 及愉景灣平日 17:00 起、馬灣 18:00 起為繁忙時段。三個場地於週末及公眾假期全日收取繁忙時段費用。")}</p></details></div><p id="accessNote" class="caption" hidden>${t("No membership required means you can book without paying a club membership fee. You may still need a booking account and must pay for court hire.", "毋須入會即無需支付會費即可訂場。仍須支付場租，亦可能需要註冊預訂帳戶。")}</p>
<div id="chips"></div><section id="conditions" hidden></section>
<div id="picks"></div><div id="grid"></div><div id="choices" hidden></div><div id="last"></div><p class="caption">${t("Times and cancellations are managed by each club. Availability opens on their site or by phone. Only confirmed facilities appear in filters.", "請到場地網站或致電查詢即時空檔及取消安排。篩選只列已確認設施。")}</p>
${page === "saved" ? "" : `<div class="upcoming"><h2>${t("Opening soon", "即將開幕")}</h2><h3>Padel Land · ${t("Sha Tin", "沙田")}</h3><p>${t("Six outdoor doubles courts · Belair Gardens, 52 Tai Chung Kiu Road. Playtomic lists the club as coming soon. Opening date and construction progress unconfirmed.", "沙田大涌橋路52號富豪花園，計劃設六個戶外雙打場。Playtomic 顯示即將開幕，工程進度及日期待公布。")}</p>${external(t("Check Playtomic", "查看 Playtomic"), "https://playtomic.com/clubs/padel-land-hong-kong")}<details><summary>${t("Other listings we’re checking", "其他待確認場地")}</summary><p>${external("X7 Padel", "https://court-sync.app/en/padel-club/x7-padel-hong-kong")} ${t("on Shui Mei Road in Yuen Long has no confirmed hours or booking details.", "位於元朗水尾路，開放時間及預訂方式待確認。")}</p></details></div>`}</section>`;
  arrange();
  $("#quickAccess").onclick = () => {
    state.access =
      state.access === "No membership required" ? "" : "No membership required";
    directory();
  };
  $("#view").onclick = () => {
    view = view === "list" ? "grid" : "list";
    try {
      localStorage.padelView = view;
    } catch {}
    render();
  };
  $("#all").onclick = () => {
    selected = new Set(
      [...document.querySelectorAll("#grid [data-save]")].map(
        (b) => b.dataset.save,
      ),
    );
    refreshChoices();
    render();
    compare();
  };
  $("#trip").onclick = () => changePlan();
  $("#editPlayers").onclick = () => {
    changePlan();
    $("#venue").textContent = t("Find a court together", "一起揀球場");
    $("#friends").open = true;
    $("#friends").scrollIntoView({ block: "center" });
  };
  updateRecent();
  $("#rain").onclick = () => {
    state.rain = !state.rain;
    render();
  };
  $("#near").onclick = () => {
    sheet(
      t("Travelling from", "出發地點"),
      `<div id="stations"><input type="search" aria-label="${t("Search areas and MTR stations", "搜尋地區及港鐵站")}" placeholder="${t("Area, district or station", "地區、站名或代碼")}">${origin ? `<button id="unset">${t("Clear origin", "清除出發地點")}</button>` : ""}<select aria-label="${t("District", "地區")}"><option value="">${t("All 18 districts", "全部十八區")}</option></select><div class="stops"></div></div>`,
    );
    const choose = (code) => {
      origin = code;
      state.sort = active ? "group" : code ? "Quickest" : "";
      if (active) saveGame({ plan, origin, people, goal });
      close();
      directory();
      $("#near").focus();
    };
    if (origin) $("#unset").onclick = () => choose("");
    picker($("#stations"), choose);
    for (const [k, label] of places())
      if (Object.hasOwn(origins, profile[k])) {
        const btn = document.createElement("button");
        btn.textContent = label + " · " + originName(profile[k]);
        btn.onclick = () => choose(profile[k]);
        $("#stations input").before(btn);
      }
  };
  $("#filter").onclick = () => {
    sheet(
      t("Filter courts", "篩選球場"),
      `<div class="more">${filters
        .filter(([k]) => !["access", "sort"].includes(k))
        .map(select)
        .join(
          "",
        )}</div><button class="primary" id="apply">${t("Show courts", "顯示場地")}</button>`,
    );
    $("#apply").onclick = () => {
      for (const el of document.querySelectorAll(".more select"))
        state[el.name] = el.value;
      close();
      directory();
      $("#filter").focus();
    };
  };
  if ($(".hero input")) {
    $("input").value = state.q || "";
    $("input").oninput = (e) => {
      state.q = e.target.value;
      render();
    };
    $("form").onsubmit = (e) => {
      e.preventDefault();
      $("input").blur();
      $(".listing").scrollIntoView();
    };
  }
  document.querySelectorAll(".tools select").forEach(
    (el) =>
      (el.onchange = () => {
        state[el.name] = el.value;
        render();
      }),
  );
  document.querySelectorAll("[data-time]").forEach(
    (el) =>
      (el.onclick = () => {
        active = false;
        if (state.sort === "group") state.sort = "";
        period = el.dataset.time;
        document
          .querySelectorAll("[data-time]")
          .forEach((b) => b.setAttribute("aria-pressed", b === el));
        render();
      }),
  );
  $("#weather").onclick = () => {
    const section = $("#conditions");
    section.hidden = !section.hidden;
    $("#weather").setAttribute("aria-expanded", !section.hidden);
  };
  $("#reset").onclick = () => {
    state = {};
    origin = "";
    active = false;
    period = "base";
    directory();
    $("[name=access]").focus();
  };
  refreshChoices();
  render();
}
function paintWeather() {
  if (!$("#weather")) return;
  const stamp = weather?.temperature?.recordTime;
  const time = (v) =>
    new Date(v).toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Hong_Kong",
    });
  const fresh = stamp && Math.abs(Date.now() - Date.parse(stamp)) < 7200000;
  $("#conditions").innerHTML = external(
    fresh
      ? t("HKO · " + time(stamp), "天文台 · " + time(stamp))
      : t("Check HKO weather", "查看天文台天氣"),
    "https://www.hko.gov.hk/" + t("en", "tc") + "/index.html",
  );
  if (!fresh) return;
  const observations = clubs
    .map((c) => {
      const temp = weather.temperature.data.find(
        (x) => x.place === c.station,
      )?.value;
      const rain = weather.rainfall?.data.find(
        (x) => x.place === c.district,
      )?.max;
      return `<tr><td>${tr(c.area)}</td><td>${Number.isFinite(temp) ? temp + "°C" : "—"}</td><td>${Number.isFinite(rain) ? rain + " mm" : "—"}</td></tr>`;
    })
    .join("");
  $("#conditions").insertAdjacentHTML(
    "beforeend",
    `<table><thead><tr><th>${t("Area", "地區")}</th><th>${t("Nearby station", "鄰近測站")}</th><th>${t("District rain (1h)", "區內一小時雨量")}</th></tr></thead><tbody>${observations}</tbody></table>`,
  );
}
async function updateWeather() {
  try {
    const r = await fetch(
      "https://data.weather.gov.hk/weatherAPI/opendata/weather.php?dataType=rhrread&lang=en",
      { signal: AbortSignal.timeout(8000) },
    );
    if (r.ok) weather = await r.json();
  } catch {}
  paintWeather();
}
let recent = [];
try {
  recent = JSON.parse(localStorage.padelRecent || "[]")
    .map((id) => clubs.find((c) => c.id === id))
    .filter(Boolean)
    .slice(0, 3);
} catch {}
function updateRecent() {
  $("#last").innerHTML = recent.length
    ? `<h3>${t("Recently viewed", "最近查看")}</h3>` +
      recent.map((c) => `<a href="#club/${c.id}">${c.name}</a>`).join(" · ")
    : "";
}

function photos(c) {
  const source =
    c.id === "pm"
      ? c.url
      : c.sources.find(([label]) => /photo/i.test(label))?.[1];
  return source ? external(t("Venue photos", "場地相片"), source) : "";
}
function detail(c) {
  recent = [c, ...recent.filter((x) => x.id !== c.id)].slice(0, 3);
  if ($("#last")) updateRecent();
  try {
    localStorage.padelRecent = JSON.stringify(recent.map((x) => x.id));
  } catch {}

  refreshScores();
  if (origin) routes = journeys(origin, active ? plan : null);
  const report =
    "https://github.com/joemunnshk/padel-hk/issues/new?" +
    new URLSearchParams({
      title: c.name + " · " + t("Listing correction", "場地資料更正"),
      body: t(
        "What changed? Please include a source link and date. This report is public.",
        "請提供更正資料、來源及日期。內容將公開。",
      ),
    });
  dialog.innerHTML = `<div class="photo"><img src="assets/${c.id}.webp" alt="">${heart(c)}${closeBtn()}</div><div class="body"><small>${tr(c.area)}</small><h2 id="venue">${c.name}</h2>${accessLine(c)}${invitation(c)}<div class="links"><span id="inviteLink">${invite(c)}</span> ${photos(c)}</div>${partner(c.id)}<strong class="hours">${opening(c)}</strong><p>${tr(c.type)} · ${tr(c.size)}</p><h3>${t("Court hire", "場租")}</h3>${c.id === "mw" ? maWanRates(c) + `<p>${t("The price changes at 6pm on weekdays. Check Playbypoint to see if the offer applies on your date.", "平日晚上六時起按繁忙時段收費。請在 Playbypoint 確認優惠是否適用。")}</p>` : `<p>${rate(c)}${t(". ", "。")}${c.rate}</p>${tariff(c)}`}<small>${checked()}</small>${active ? `<div class="sail">${prettyDate(plan.date)} · ${plan.time} · ${plan.duration} min<br>${groupPrice(c, true)}</div>` : ""}
<h3>${t("First visit", "首次到訪")}</h3><p>${arrival(c)}</p><h3>${t("Membership and booking", "會籍及預訂")}</h3><p>${c.book}</p>${c.id === "pm" ? `<details id="schedule"><summary>${t("Open AIRSIDE booking calendar", "開啟 AIRSIDE 預訂日曆")}</summary><p>${t("Select Padel to check dates with Pick & Match. If asked to sign in, use the club link below.", "請選 Padel 查閱日期。如需登入，請用下方連結前往場地網站。")}</p></details>` : ""}<h3>${t("Getting there", "交通")}</h3>${itinerary(routes[c.id])}${routes[c.id]?.local ? "" : `<b>${c.transit}</b>`}<p>${c.address}</p>${routes[c.id]?.local ? "" : `<p>${c.travel}</p>`}${external(t("Walking time from my location", "從我的位置步行所需時間"), directions(c) + "&travelmode=walking")}
${visit(c, plan, transport(c), routes[c.id]?.local)}<details><summary>${t("At the court", "場地資料")}</summary><p>${dims(c)} · ${c.id === "pm" ? t("Ceiling height unconfirmed", "樓底高度待確認") : c.type.includes("covered") ? t("Roof clearance unconfirmed", "上蓋高度待確認") : t("Open air", "露天")}</p><p>${features(c)}</p><p>${c.extra}</p><details><summary>${t("What to check before booking", "訂場前確認")}</summary><p>${t("Planning a group game? Check that adjacent courts are available at the same time and ask how early you can reserve. For evening games confirm lighting. For step-free access, ask which entrance leads to the court and changing rooms.", "多人訂場時請先確認能否同時預訂相鄰球場及最早可預約的日子。晚上打球請確認照明。如需無障礙通道，請查詢球場及更衣室的入口。")}</p></details>
</details><details><summary>${t("Equipment", "租借器材")}</summary><p>${c.gear}</p></details><details><summary>${t("Cancellations", "取消預約")}</summary><p>${c.policy}</p></details>
${c.phone ? `<a href="tel:+852${c.phone}">${icon("Phone")} +852 ${c.phone.slice(0, 4)} ${c.phone.slice(4)}</a>` : ""}
<details><summary>${t("Photos & sources", "相片及資料來源")}</summary><div class="links">${c.sources.map(([label, url]) => external(tr(label), url)).join(" ")} ${external(t("Report incorrect information", "報告資料錯誤"), report)}</div></details></div>
<div class="actions">${external(t("Directions", "路線"), directions(c))}${slots(c)}</div>`;
  let touch;
  dialog.ontouchstart = (e) => {
    touch =
      e.touches.length === 1 &&
      !e.target.closest("input,select,textarea,button,iframe")
        ? e.touches[0]
        : null;
  };
  dialog.ontouchend = (e) => {
    if (!touch) return;
    const dx = e.changedTouches[0].clientX - touch.clientX,
      dy = e.changedTouches[0].clientY - touch.clientY;
    if (Math.abs(dx) < 90 || Math.abs(dy) > 40 || !$("#grid")) return;
    const ids = [...document.querySelectorAll("#grid [data-save]")].map(
      (b) => b.dataset.save,
    );
    const id = ids[ids.indexOf(c.id) + (dx < 0 ? 1 : -1)];
    if (id) {
      history.replaceState(history.state, "", "#club/" + id);
      route();
    }
  };
  bindVisit(c);
  function wireInvite() {
    if ($("#editGame")) $("#editGame").onclick = () => changePlan(c);
    if ($("#booked"))
      $("#booked").onchange = (e) => {
        booked = e.target.checked ? bookingKey(c) : null;
        $(".gameInvite").outerHTML = invitation(c);
        $("#inviteLink").innerHTML = invite(c);
        wireInvite();
      };
  }
  wireInvite();
  if ($("#grid") && $("#grid").children.length > 1)
    dialog
      .querySelector(".body")
      .insertAdjacentHTML(
        "afterbegin",
        `<small class="swipe">${t("Swipe to compare venues →", "左右滑動比較場地 →")}</small>`,
      );
  if (!active) {
    const btn = document.createElement("button");
    btn.className = "primary";
    btn.textContent = t("Plan a game", "計劃訂場");
    btn.onclick = () => changePlan(c);
    dialog.querySelector(".body .links").after(btn);
  }
  if ($("#changeTrip")) $("#changeTrip").onclick = () => changePlan(c);
  const schedule = $("#schedule");
  if (schedule)
    schedule.ontoggle = () => {
      if (!schedule.open || schedule.querySelector("iframe")) return;
      const frame = document.createElement("iframe");
      frame.title = "Pick & Match AIRSIDE";
      frame.src = airBooking;
      schedule.append(frame);
    };
  dialog.showModal();
  dialog.scrollTop = 0;
  $(".close").onclick = close;
}
function close() {
  if (dialog.classList.contains("compare")) {
    dialog.close();
    dialog.classList.remove("compare", "sheet");
    const current = clubs.find((c) => location.hash === "#club/" + c.id);
    if (current) {
      detail(current);
      $("#changeTrip")?.focus();
    }
    if (location.hash === "#compare") history.replaceState(null, "", "#courts");
    return;
  }
  if (history.state?.club) history.back();
  else location.replace("#courts");
}
dialog.oncancel = (e) => {
  e.preventDefault();
  close();
};
dialog.onclick = (e) => {
  if (
    (e.target === dialog &&
      e.target.getBoundingClientRect().left > e.clientX) ||
    (e.target === dialog && e.clientX > dialog.getBoundingClientRect().right)
  )
    close();
};
function menu(open) {
  $("#menu").setAttribute("aria-expanded", open);
  $("#nav").classList.toggle("show", open);
}
document.body.insertAdjacentHTML(
  "beforeend",
  `<div class="dock"><a href="#courts">${t("Courts", "球場")}</a><button id="dockCompare">${t("Compare", "比較")}</button><a href="#saved">${t("Saved", "收藏")}</a><a href="#tools">${t("Tools", "工具")}</a><a href="#local">${t("Guides", "指南")}</a></div>`,
);
$("#dockCompare").onclick = () => {
  if (!$("#grid")) {
    history.pushState(null, "", "#courts");
    route();
  }
  if (selected.size >= 2) compare();
  else $("#all").click();
};
$("#menu").onclick = () => menu(!$("#nav").classList.contains("show"));
document.onkeydown = (e) => {
  if (e.key === "Escape") menu(false);
};
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-save]");
  if (b) {
    let id = b.dataset.save;
    saved.has(id) ? saved.delete(id) : saved.add(id);
    if (page === "saved" && !saved.has(id)) {
      selected.delete(id);
      refreshChoices();
    }
    try {
      localStorage.padelHK = JSON.stringify([...saved]);
    } catch {}
    document
      .querySelectorAll('[data-save="' + id + '"]')
      .forEach((el) => el.setAttribute("aria-pressed", saved.has(id)));
    total();
    if (page === "saved" && !dialog.open) render();
  }
  const link = e.target.closest("a");
  if (!link) return;
  menu(false);
  if (link.classList.contains("skip")) {
    e.preventDefault();
    main.focus();
    return;
  }
  if (
    link.getAttribute("href")?.startsWith("#club/") &&
    !e.metaKey &&
    !e.ctrlKey &&
    !e.shiftKey
  ) {
    e.preventDefault();
    previous = link;
    history.pushState({ club: true, from: page }, "", link.hash);
    route();
  }
});
function total() {
  $("#total").textContent = saved.size ? " " + saved.size : "";
}
const scrollPositions = {};
function route() {
  const [tool, section] = location.hash.slice(1).split("/");
  const hash = tool === "tools" ? tool : location.hash.slice(1),
    club = clubs.find((c) => hash === "club/" + c.id);
  let next = club
    ? history.state?.from || "courts"
    : Object.hasOwn(pages, hash) || hash === "saved"
      ? hash
      : "courts";
  if (dialog.open) {
    dialog.close();
    dialog.classList.remove("compare", "sheet");
    previous?.focus({ preventScroll: true });
  }
  if (next !== page) {
    $("#dockCompare").disabled = false;
    if ($("#grid")) scrollPositions[page] = window.scrollY;
    page = next;
    document
      .querySelectorAll("header a")
      .forEach((a) =>
        a.hash === "#" + page
          ? a.setAttribute("aria-current", "page")
          : a.removeAttribute("aria-current"),
      );
    if (page === "saved") {
      state.q = "";
      selected = new Set([...selected].filter((id) => saved.has(id)));
    }
    if (pages[page])
      main.innerHTML =
        '<div class="reading wrap">' +
        convert(resources[page] || reading(page, pages)) +
        "</div>";
    else directory();
    if (pages[page]) enhance(page);
    if ($("#grid")) window.scrollTo(0, scrollPositions[page] || 0);
    else window.scrollTo(0, 0);
  } else if ($("#grid") && !club) {
    sync();
    if (page === "saved") render();
  }
  document.title =
    (club?.name || $("h1").innerText.replace(/\n/g, " ")) + " | Padel HK";
  document
    .querySelectorAll(".dock a")
    .forEach((a) => a.toggleAttribute("data-current", a.hash === "#" + page));
  if (page === "tools" && !club) {
    if (section) document.getElementById("tool-" + section)?.scrollIntoView();
    else window.scrollTo(0, 0);
  }
  if (club) detail(club);
  else if (hash === "compare" && selected.size >= 2) compare();
}
document.body.insertAdjacentHTML(
  "beforeend",
  `<div id="floating" hidden>${switcher()}</div>`,
);
new IntersectionObserver(
  ([e]) => ($("#floating").hidden = e.isIntersecting),
).observe($("header"));
function remember(root) {
  const fields = () => [
    ...root.querySelectorAll("input,textarea,select:not(.languages)"),
  ];
  const values = fields().map((e) => ({
    value: e.value,
    index: e.selectedIndex,
    checked: e.checked,
    code: e.dataset.code,
  }));
  const expanded = [...root.querySelectorAll("details")].map((e) => e.open);
  const scroll = [...root.querySelectorAll(".scroll,.stops,textarea")].map(
    (e) => [e.scrollLeft, e.scrollTop],
  );
  const top = root.scrollTop;
  return () => {
    fields().forEach((el, i) => {
      const v = values[i];
      if (!v) return;
      if (
        el.closest(".eventFilters") ||
        el.id === "racket" ||
        el.id === "format"
      )
        el.selectedIndex = v.index;
      else el.value = v.code ? originName(v.code) : v.value;
      if (el.type === "checkbox") el.checked = v.checked;
      if (el.matches("[list=places]")) el.oninput?.();
    });
    root
      .querySelectorAll("details")
      .forEach((d, i) => (d.open = !!expanded[i]));
    root.querySelector("#stations input")?.oninput();
    root
      .querySelectorAll(".scroll,.stops,textarea")
      .forEach((e, i) => e.scrollTo(...(scroll[i] || [0, 0])));
    root.scrollTop = top;
  };
}
function changeLanguage(value) {
  // Restore unsaved fields after rebuilding translated controls. Scores and round
  // history live in the original tool handlers, so retain those two nodes.
  const y = scrollY,
    restoreMain = remember(main),
    restoreDialog = remember(dialog);
  const activeMenus = [...document.querySelectorAll("nav details")].map(
    (d) => d.open,
  );
  const weatherOpen = $("#conditions") && !$("#conditions").hidden;
  const visible = dialog.open,
    form = visible && $("#plan"),
    kind =
      visible &&
      ($("#stations")
        ? "near"
        : $("#apply")
          ? "filter"
          : $("#expandCompare")
            ? "compare"
            : "");
  const expanded =
    visible && $("#expandCompare")?.getAttribute("aria-expanded") === "true";
  const toolNodes = [$("#score"), $("#rounds")].filter(Boolean);
  setLocale(value);
  try {
    localStorage.padelLanguage = locale;
  } catch {}
  const url = new URL(location.href);
  url.searchParams.set("lang", locale);
  history.replaceState(history.state, "", url);
  clubs = raw.map(enrich);
  periods = timeLabels();
  resources = guides(clubs);
  Object.assign(pages, resources);
  navigation();
  document
    .querySelectorAll("nav details")
    .forEach((d, i) => (d.open = activeMenus[i]));
  document.querySelectorAll("header a").forEach((a) => {
    if (a.hash === "#" + page) a.setAttribute("aria-current", "page");
  });
  if ($("#grid")) {
    directory();
    if (weatherOpen) $("#weather").click();
  } else {
    $(".reading").innerHTML = convert(resources[page] || reading(page, pages));
    enhance(page);
    for (const node of toolNodes) {
      $("#" + node.id).replaceWith(node);
      node.translateGame?.();
    }
  }
  restoreMain();
  $(".eventFilters select")?.onchange?.();
  $("#budget")?.oninput?.();
  $("#racket")?.onchange?.();
  if (page === "ratings" && $(".sail input:checked")) $(".sail").onchange();
  const club = clubs.find((c) => location.hash === "#club/" + c.id);
  if (visible) {
    if (form) {
      changePlan(club);
      const f = $("#plan").elements;
      f.players.value = form.elements.players.value;
      f.players.onchange();
      if (form.dataset.manual === "true") {
        f.courts.value = form.elements.courts.value;
        f.courts.onchange();
      } else $("#auto").click();
    } else if (kind === "compare") {
      compare();
      if (expanded) $("#expandCompare").click();
    } else if (kind) $("#" + kind).click();
    else if (club) detail(club);
    restoreDialog();
    if (form) $("#plan").elements.duration.onchange();

    $("#taxi")?.oninput?.();
    $("#dues")?.oninput?.();
  }
  document.title =
    (club?.name || $("h1").innerText.replace(/\n/g, " ")) + " | Padel HK";
  window.scrollTo({ top: y, behavior: "instant" });
}
document.addEventListener("change", (e) => {
  if (e.target.matches(".languages")) changeLanguage(e.target.value);
});
navigation();
window.onpopstate = route;
total();
route();
updateWeather();
setInterval(updateWeather, 600000);
