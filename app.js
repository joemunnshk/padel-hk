import { outbound, privacy } from "./outbound.js";
import { shoppingPages } from "./gear.js";
import {localPage} from "./local-pages.js";
import { articleBanner, banner, home, join, homeName, joinName } from "./discovery.js";
import { matchingRows } from "./court-search.js";
import { venuePicker } from "./venue-picker.js";
import {
  suggestedStart,
  sessionCost,
  appointment,
  validSlot,
  slotLabel,
  whenLabel,
  guidePrice,
  stopInfo,
  metroList,
  metroOptions,
  stationSearch,
  byStation,
  placeholder,
  finderNote,
} from "./finder.js";
import { guidesForBoth } from "./pickle-guide.js";
import { picklePlan } from "./pickle-plan.js";
import {
  gameTools,
  setupPaddle,
  players,
  pickSport,
  resetSports,
} from "./sport-sections.js";
import {
  districts,
  originalDistricts,
  sportIcon,
  sportNames,
  sportButtons,
  sportBar,
  sportGuides,
  venueIndex,
  label,
  kitLabel,
  splitLabel,
  pickleAccess,
  coachLabel,
  browse,
  results,
  venueCard,
  browseControls,
  mapLabel,
} from "./sports.js";
import { clearMap, showMap } from "./court-map.js";
import { calendarRows } from "./events.js";
import { featuredTournament, scheduleFeatureUpdates } from "./featured.js";
import {
  say,
  access as accessText,
  arrivalInfo,
  travelCard,
  startLink,
  beginner,
  searchKind,
  isPast,
} from "./visitor.js";
import { arrival, guides, interactive, setupRotation, setupBudget, setupRacket } from "./play.js";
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
  matches,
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
  publicFirst,
} from "./data.js";
import { reading } from "./reading.js";
let clubs = raw.map(enrich),
  $ = (s) => document.querySelector(s),
  main = $("main"),
  dialog = $("dialog");
const icon = (n) =>
  `<svg aria-hidden="true"><use href="/assets/icons.svg#${n}"/></svg>`;
const external = (label, url) =>
  `<a href="${url}" target="_blank" rel="noopener">${label} ${icon("ArrowUpRight")}</a>`;
let saved = new Set(),
  selected = new Set(),
  state = {},
  page,
  previous,
  weather,
  period = "base",
  rangeMode = true;
try {
  saved = new Set(JSON.parse(localStorage.padelHK || "[]"));
} catch {}
let resources = sportGuides(clubs, guides(clubs));
if (document.body.dataset.place) resources.places = localPage(document.body.dataset.place,clubs).html;
Object.assign(resources, shoppingPages(label));
Object.assign(pages, resources);
function enhance(page) {
  $(".reading").insertAdjacentHTML(
    "beforeend",
    `<button class="backTop">↑ ${say("Back to top", "回到頁首", "ページ上部へ")}</button>`,
  );
  $(".backTop").onclick = () => {
    $(".brand").focus();
    window.scrollTo(0, 0);
  };
  if (page === "guide") {
    $("h1").insertAdjacentHTML("afterend", beginner());
    for (const a of main.querySelectorAll(".starter a[href='#courts']"))
      a.onclick = () => {
        sport = "padel";
        state = a.hasAttribute("data-public")
          ? { access: "No membership required" }
          : { q: say("racket", "球拍", "ラケット") };
        active = false;
        rangeMode = true;
        period = "base";
        scrollPositions.courts = 0;
      };
  }
  if (page === "pros") players($(".reading"), sport);
  if (page === "rules") {
    $("h1").textContent = rulesLabel();
    interactive(people, plan);
    gameTools($(".reading"), sport);
  }
  if (page === "local") setupBudget();
  if (page === "equipment") {
    setupPaddle($("#paddleGuide"));
    setupRacket();
    if (profile.level > 0) {
      $("#racket").selectedIndex = profile.level - 1;
      $("#racket").onchange();
    }
  }

  if (page === "guide") {
    $(".starter").insertAdjacentHTML(
      "afterend",
      `<figure class="game"><img src="/assets/gp.webp" alt=""><figcaption>${t("Doubles · two players on each side of the net. One court for four players.", "雙打每邊兩人，四人共用一個場。")}</figcaption></figure>`,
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
    main
      .querySelector("h1")
      .insertAdjacentHTML("afterend", featuredTournament(false));
    const selectors = [...main.querySelectorAll(".eventFilters select")];
    const calendar = $(".schedule"),
      root = $(".reading");
    const intro = root.querySelector("h1 + .openFeature + p, h1 + p");
    intro.textContent = label(
      "Open a tournament to check entries and draws. Calendar dates are local to the venue.",
      "按賽事查看報名及籤表。日期按當地時間顯示。",
      "点击赛事查看报名及签表。日期按当地时间显示。",
      "大会名からエントリーと組み合わせを確認。日付は開催地基準です。",
      "Abre el torneo para consultar inscripciones y cuadros. Fechas locales.",
    );
    let game;
    const padelDetails = [root.querySelector(".caption")];
    for (
      let n = calendar.nextElementSibling;
      n && !n.matches(".backTop");
      n = n.nextElementSibling
    )
      padelDetails.push(n);
    calendar.insertAdjacentHTML(
      "afterend",
      `<p id="tourSource"><a href="https://www.ppatour-asia.com/pro-tour/">PPA Tour Asia ↗</a> · ${label("Entries checked 31 Dec 2026. Divisions can fill early.", "2026年12月31日核對報名。各組別可能提早額滿。", "2026年12月31日核对报名。各组别可能提前额满。", "2026年12月31日確認。各部門は早めに満員になる場合があります。", "Inscripciones revisadas el 31 dic 2026. Las plazas pueden agotarse antes.")}</p>`,
    );

    for (const select of selectors.slice(1)) {
      const group = document.createElement("div");
      group.className = "eventButtons";
      group.setAttribute("role", "group");
      group.setAttribute("aria-label", select.options[0].text);
      select.parentElement.hidden = true;
      select.parentElement.after(group);
      for (const opt of select.options) {
        const b = document.createElement("button");
        b.textContent = opt.text;
        b.onclick = () => {
          select.selectedIndex = opt.index;
          select.onchange();
        };
        group.append(b);
      }
    }
    for (const select of selectors)
      select.onchange = () => {
        const rows = [...main.querySelectorAll(".schedule tbody tr")];
        const matches = (row) => game === "both" || row.dataset.game === game;
        const promo = root.querySelector(".openFeature");
        if (promo) promo.hidden = game === "pickleball";
        for (const el of padelDetails)
          if (el) el.hidden = game === "pickleball";
        $("#tourSource").hidden = game === "padel";
        for (const el of selectors) {
          for (const opt of el.options)
            opt.hidden =
              !!opt.value &&
              !rows.some(
                (row) =>
                  matches(row) &&
                  row.dataset[el.name].split("|").includes(opt.value),
              );
          if (el.selectedOptions[0]?.hidden) el.selectedIndex = 0;
          if (el.name !== "country") {
            const group = el.parentElement.nextElementSibling;
            group.hidden = [...el.options].filter((o) => !o.hidden).length < 2;
            [...group.children].forEach((b, i) => {
              b.hidden = el.options[i].hidden;
              b.setAttribute("aria-pressed", i === el.selectedIndex);
            });
          }
        }
        rows.forEach(
          (row) =>
            (row.hidden =
              !matches(row) ||
              selectors.some(
                (el) =>
                  el.value &&
                  !row.dataset[el.name].split("|").includes(el.value),
              )),
        );
        $("#eventCount").textContent =
          rows.filter((row) => !row.hidden).length + t(" events", " 場賽事");
      };
    pickSport(root, page, sport, (key) => {
      game = key;
      selectors[0].onchange();
    });
  }
  if (
    ["guide", "local", "ratings", "history", "equipment", "coaching"].includes(
      page,
    )
  ) {
    const root = $(".reading");
    root.append($(".backTop"));
    guidesForBoth(root, page, sport);
    if (page === "local") {
      $(".backTop").insertAdjacentHTML(
        "beforebegin",
        '<section id="rotation">' + guides(clubs).rotation + "</section>",
      );
      setupRotation(people, plan);
    }
  }
  articleBanner($(".reading"));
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
  `<select class="languages" aria-label="${locale === "es" ? "Idioma" : "Language"}">${languageOptions()}</select>`;
function rulesLabel() {
  return label(
    "Rules & scoring",
    "規則與計分",
    "规则与计分",
    "ルールと得点",
    "Reglas y puntos",
  );
}
function navigation() {
  for (const button of languages)
    button.setAttribute("aria-pressed", button.value === locale);
  $("#language").setAttribute(
    "aria-label",
    locale === "es" ? "Idioma" : "Language",
  );
  document.documentElement.lang = locale === "zh" ? "zh-Hant-HK" : locale;
  document.querySelectorAll(".languages").forEach((el) => {
    el.setAttribute("aria-label", $("#language").getAttribute("aria-label"));
    el.innerHTML = languageOptions();
  });
  $("#nav").innerHTML =
    `<a href="/">${homeName()}</a><a href="#courts">${t("Courts", "球場")}</a><a href="#join">${joinName()}</a>
 <details><summary>${t("Learn", "學習")}</summary><div><a href="#guide">${t("First game", "新手指南")}</a><a href="#rules">${rulesLabel()}</a><a href="#local">${t("Guides", "指南")}</a><a href="#ratings">${t("Ratings", "級別")}</a><a href="#coaching">${coachLabel()}</a></div></details>
 <a href="#equipment">${kitLabel()}</a><a href="#events">${t("Competitions", "賽事")}</a>
 <details><summary>${t("More", "更多")}</summary><div><a href="#pros">${t("Pro players", "職業球手")}</a><a href="#history">${t("History", "歷史")}</a><a href="#saved">${t("Saved", "收藏")}</a><a href="#sources">${t("Sources & credits", "資料來源")}</a></div></details>`;
  $(".saved").childNodes[1].textContent = t("Saved", "收藏");
  let notice = document.getElementById("clickNotice");
  if (!notice) {
    notice = document.createElement("p");
    notice.id = "clickNotice";
    notice.className = "wrap caption";
    $("footer").append(notice);
  }
  notice.textContent = privacy(label);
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
          label("Join", "加入", "加入", "参加", "Jugar"),
          t("Saved", "收藏"),
          t("Learn", "學習"),
          t("More", "更多"),
        ][i]),
    );
}
document.addEventListener("click", (e) =>
  document.querySelectorAll("nav details").forEach((d) => {
    if (
      !e.target.closest("#dockMore") &&
      (!d.contains(e.target) || e.target.closest("a"))
    )
      d.open = false;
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
  [
    "sort",
    "Recommended",
    "ArrowUpDown",
    ["Lowest price", "Highest price", "Name A–Z"],
  ],
];
const query = new URLSearchParams(location.search);
const defaultRoute = document.body.dataset.route || "";
const defaultSport = document.body.dataset.sportDefault;
const initialTitle = document.title;
const currentRoute = () => location.hash.slice(1) || history.state?.cleanPage || defaultRoute;
let sport = query.get("sport") || defaultSport;
if (
  !sport &&
  !query.has("date") &&
  !query.has("invite") &&
  !query.has("compare")
) {
  try {
    sport = localStorage.padelSport;
  } catch {}
}
if (!Object.hasOwn(sportNames(), sport))
  sport = [
    "date",
    "invite",
    "compare",
    "booked",
    "from",
    "q",
    "mine",
    "sort",
  ].some((k) => query.has(k))
    ? "padel"
    : "both";
let mapped = query.has("map");
let slot = validSlot(query.get("day"), query.get("at"), query.get("length"));
function discovery(c) {
  return {
    metro: stopInfo(c),
    prices: slot
      ? {
          padel: c.hours ? guidePrice(c, "padel", slot) : "",
          pickleball: c.pickle ? guidePrice(c, "pickleball", slot) : "",
        }
      : null,
  };
}
function finderState(code) {
  $("#finderNote").textContent = finderNote(slot, code);
  $("#finderNote").hidden = !slot && !code;
  $("#when").setAttribute("aria-pressed", !!slot);
  $("#when span").textContent = slotLabel(slot);
  $("#when").setAttribute("aria-label", slotLabel(slot));
}

browse.q = query.get("find") || "";
browse.district = districts.includes(query.get("district"))
  ? query.get("district")
  : "";
browse.publicOnly = query.has("publicOnly");
browse.free = query.has("free");
browse.indoor = query.has("inside");
browse.shared = query.has("shared");
browse.sort = ["Lowest price", "Name A–Z"].includes(query.get("order"))
  ? query.get("order")
  : "";
let origin = Object.hasOwn(origins, query.get("from")) ? query.get("from") : "",
  routes = {},
  active = false,
  plan = defaults(),
  people = [],
  goal = "cost",
  scores = {};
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
        matches,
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
<small>${t("Save your usual time, duration, racket rentals and players with this plan. Home and work appear under Travelling from.", "儲存時間、時長、租拍及球員偏好。可在出發地點選擇住所或工作地點。")}</small><button type="button" id="forget">${t("Forget saved plan", "清除已儲存的計劃")}</button></details>`;

const linked = query.has("date") ? parsePlan(query) : null;
if (linked) {
  plan = linked;
  active = true;
} else if (
  memory &&
  !slot &&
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
  if (
    !origin &&
    !query.has("from") &&
    !query.has("plain") &&
    !linked &&
    Object.hasOwn(origins, localStorage.padelOrigin)
  )
    origin = localStorage.padelOrigin;
} catch {}
for (const [key, , , values] of filters)
  if (values.includes(query.get(key))) state[key] = query.get(key);

if (query.get("sort") === "price") state.sort = "Lowest price";
if (origin && query.get("sort") === "Quickest") state.sort = "Quickest";
state.q = query.get("q") || "";
state.rain = query.has("rain");

selected = new Set(
  (query.get("compare") || "")
    .split(",")
    .filter((id) => clubs.some((c) => c.id === id)),
);
if (["base", "peak", "weekend"].includes(query.get("period"))) {
  period = query.get("period");
  rangeMode = false;
}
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
  const u = new URL("/courts/" + c.slug + "/", location.href);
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
    "PRODID:-//Rally852//Game//EN",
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
    sport !== "padel" ||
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
  const padelView = sport === "padel";
  for (const [k, v] of Object.entries({
    ...(padelView ? state : {}),
    sort: padelView && (state.sort || (active ? "recommended" : "")),
    period: padelView && !rangeMode ? period : "",
    map: mapped ? 1 : "",
    day: slot?.date,
    at: slot?.time,
    length: slot?.duration,
    sport,
    find: sport !== "padel" && browse.q,
    district: browse.district,
    publicOnly: sport !== "padel" && browse.publicOnly ? 1 : "",
    free: sport !== "padel" && browse.free ? 1 : "",
    inside: sport !== "padel" && browse.indoor ? 1 : "",
    shared: sport !== "padel" && browse.shared ? 1 : "",
    order: sport !== "padel" && browse.sort,
    mine: padelView && active ? 1 : "",
    goal: padelView && active ? goal : "",
    plain: padelView && !active && memory ? 1 : "",
    from: padelView && origin,
    compare: padelView && [...selected].join(","),
  })) {
    if (v) url.searchParams.set(k, v);
    else url.searchParams.delete(k);
  }
  for (const [k, v] of Object.entries(plan))
    if (active && padelView) url.searchParams.set(k, v);
    else url.searchParams.delete(k);
  if (sport === defaultSport) url.searchParams.delete("sport");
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
function groupAdvancedFields(form, pickle) {
  const advanced = document.createElement("details");
  advanced.className = "wide advancedPlan";
  advanced.innerHTML = `<summary>${label("Advanced", "進階設定", "高级设置", "詳細設定", "Opciones avanzadas")}</summary><div class="fields"></div>`;
  const fields = advanced.querySelector(".fields");
  const controls = pickle
    ? ["courts", "fee", "extras"]
        .map((k) => form.elements[k].parentElement)
        .concat(form.elements.start.closest("details"))
    : [...form.querySelectorAll(":scope > .roster, :scope > details")];
  controls[0].before(advanced);
  fields.append(...controls);
  advanced.addEventListener(
    "invalid",
    () => {
      advanced.open = true;
    },
    true,
  );
}
function changePlan(c, game, id) {
  game ??= c
    ? "padel"
    : main.querySelector(".sports [aria-pressed=true]")?.dataset.sport || sport;
  if (game === "both") game = "padel";
  const pickle = game === "pickleball";
  sheet(
    splitLabel(),
    sportButtons(game, false) +
      planFields(
        slot ? { ...plan, ...slot } : plan,
        pickle ? "" : groupFields(plan, people, origin, goal) + prefFields(),
      ),
  );

  for (const btn of dialog.querySelectorAll("[data-sport]"))
    btn.onclick = () => {
      if (btn.dataset.sport !== game) changePlan(c, btn.dataset.sport, c?.id);
    };
  const roster = !pickle && bindGroup($("#plan"), people);
  const f = $("#plan").elements;
  const instant = new Date(Date.now() + 8 * 3600000);
  const suggested = suggestedStart();
  $("#now").textContent = slotLabel(suggested);
  const error = $("#planError");
  function validateTime() {
    const bad = isPast({ date: f.date.value, time: f.time.value });
    error.hidden = !bad;
    error.textContent = bad
      ? say(
          "Choose a later start time or another day (Hong Kong time).",
          "請選擇較後時間或其他日期（香港時間）。",
          "香港時間で今より後の日時を選択してください。",
        )
      : "";
    f.time.setAttribute("aria-invalid", bad);
    f.time.setAttribute("aria-describedby", "planError");
    return !bad;
  }
  f.time.oninput = f.date.oninput = validateTime;
  $("#now").disabled = suggested.date > "2027-12-31";
  $("#weekend").disabled =
    new Date(
      instant.getTime() + (6 - instant.getUTCDay() || 7) * 86400000,
    ).getUTCFullYear() > 2027;
  $("#now").onclick = () => {
    const next = suggestedStart();
    f.date.value = next.date;
    f.time.value = next.time;
    $("#now").textContent = slotLabel(next);
    validateTime();
  };
  $("#weekend").onclick = () => {
    const d = new Date(instant);
    d.setUTCDate(
      d.getUTCDate() + 6 - d.getUTCDay() + (d.getUTCDay() === 6 ? 7 : 0),
    );
    f.date.value = d.toISOString().slice(0, 10);
    validateTime();
  };
  if (pickle) {
    const chosen = results(
      clubs,
      "pickleball",
      stationSearch(browse.q) ? { ...browse, q: "" } : browse,
    ).filter((c) => page !== "saved" || saved.has(c.id));
    const options = new Map(
      [...chosen, ...results(clubs, "pickleball", {})].map((c) => [c.id, c]),
    );
    picklePlan(dialog, [...options.values()], id, slot, saved);
    return groupAdvancedFields($("#plan"), true);
  }
  venuePicker(
    $("#plan"),
    results(clubs, "padel", {}),
    id ?? c?.id,
    saved,
    true,
  );
  groupAdvancedFields($("#plan"), false);
  if (!slot && !active && (!memory || isPast(plan))) $("#now").click();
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
      localStorage.removeItem("padelOrigin");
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
    if ($("#grid, #sportResults")) directory();
    else if (!c) {
      history.pushState(null, "", "#courts");
      route();
    } else sync();
    if (c) detail(c);
  };

  $("#plan").onsubmit = (e) => {
    e.preventDefault();
    if (!validateTime()) {
      f.time.focus();
      return;
    }
    const next = parsePlan(new URLSearchParams(new FormData(e.currentTarget)));
    if (!next) {
      error.hidden = false;
      error.textContent = t(
        "Check the date and player count.",
        "請確認日期及人數。",
      );
      error.scrollIntoView({ block: "center" });
      return;
    }
    const target = f.padelPlace.value;
    slot = null;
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
    sport = "padel";
    state.sort = "group";
    if (!saveGame({ plan, origin, people, goal }))
      alert(t("This browser could not save your plan.", "無法儲存計劃。"));
    refreshScores();
    dialog.close();
    dialog.classList.remove("compare", "sheet");
    if ($("#grid, #sportResults")) directory();
    else sync();
    if (target && target !== c?.id) {
      location.hash = "#club/" + target;
    } else if (!target) {
      if (c || !$("#grid")) location.hash = "#courts";
    } else if (c) {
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
// Public Book Now destinations. Keep the club homepages for venue information.
const bookingPages = {
  mw: "https://mawansports.playbypoint.com/book/mawansports",
  gp: "https://goparksports.playbypoint.com/book/goparksports",
  sk: "https://padelplus.playbypoint.com/book/padelplus",
  tp: "https://book.padelplus.com.hk/book/padelplustaikoo",
  pm: airBooking,
};
function slots(c, compact = false) {
  const call = c.id === "db";
  const label = call
    ? say("Call to book", "致電訂場", "電話予約")
    : say("Book court", "預訂球場", "コート予約");
  const hint = {
    db: say(
      "Have your member number ready",
      "請備妥會員號碼",
      "会員番号を用意",
    ),
    mw: say(
      "Playbypoint · Select padel",
      "Playbypoint · 選板式網球",
      "Playbypointでパデルを選択",
    ),
    gp: say(
      "Playbypoint account required",
      "須有 Playbypoint 帳戶",
      "Playbypoint登録が必要",
    ),
    sk: say("Member sign-in", "會員登入", "会員ログイン"),
    tp: say("PADEL+ account required", "須有 PADEL+ 帳戶", "PADEL+登録が必要"),
    pm: say(
      "Pick & Match · Select padel",
      "Pick & Match · 選板式網球",
      "Pick & Matchでパデルを選択",
    ),
  }[c.id];
  const link = call
    ? `href="tel:+852${c.phone}"`
    : `href="${bookingPages[c.id]}" target="_blank" rel="noopener"`;
  if (compact) return `<a ${link}>${label} ↗</a>`;
  const when =
    active && !isPast(plan)
      ? `<span>${prettyDate(plan.date)} · ${plan.time} HKT</span>`
      : "";
  return `<a class="bookCourt" ${link}><strong>${label} ${icon(call ? "Phone" : "ArrowUpRight")}</strong><span>${hint}</span>${when}</a>`;
}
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
    ? say("Open daily ", "每日開放 ", "毎日 ") + c.hours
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
  `<strong class="access ${c.access === "No membership required" ? "public" : ""}">${accessText(c)}${profile.passes?.includes?.(c.id) ? t(" · Group access", " · 同行會員") : c.id === "sk" ? " · HK$500/" + t("yr", "年") : c.id === "tp" ? `<small>Club Pass · HK$800/${t("yr", "年")}</small>` : ""}</strong>`;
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
function hourlyLabel(c, allRates = false) {
  const n = hourly(c);
  if (!n) return money(c);
  if (!allRates && !rangeMode) return money(c);
  const high = Math.max(n, c.peak || 0, c.weekend || 0);
  return (
    (c.id === "gp" ? "≈ " : high === n ? t("From ", "低至 ") : "") +
    "HK$" +
    n +
    (high > n ? "–" + high : "")
  );
}
function cardPrice(c) {
  const split = (n) => (Number.isInteger(n / 4) ? n / 4 : (n / 4).toFixed(2));
  if (active) return memberRate(c) + groupPrice(c);
  const n = hourly(c),
    high = rangeMode ? Math.max(n, c.peak || 0, c.weekend || 0) : n;
  const tag =
    c.id === "mw"
      ? t("Opening offer", "開幕優惠")
      : c.id === "gp"
        ? tr("Estimated rate")
        : c.minutes
          ? "HK$480 / 90 min"
          : c.id === "tp"
            ? say("Starting rate", "起價", "最低料金")
            : "";
  return `<b>${hourlyLabel(c)}</b> ${n ? t("per court per hour", "每場每小時") : ""}${n ? `<small>HK$${split(n)}${high > n ? "–" + split(high) : ""} ${t("each · 4 players", "每人 · 四人")}</small>` : ""}<small>${[tag, !rangeMode && band(c)].filter(Boolean).join(" · ")}</small>`;
}
function pickLabel(c) {
  if (c.access !== "No membership required") return "";
  const label = { mw: "Budget pick", gp: "Group pick" }[c.id];
  return label ? `<strong class="venuePick">${tr(label)}</strong>` : "";
}
const card = (c, recommended) =>
  venueCard(c, "padel", heart, {
    ...discovery(c),
    price:
      active || !rangeMode
        ? cardPrice(c)
        : `${hourlyLabel(c)} <small>${t("per court per hour", "每場每小時")}</small>`,
    booking: slots(c, true),
    summary: `${origin ? `<strong class="commute">${summary(routes[c.id])}</strong>` : ""}${state.rain ? `<small>${cover(c)}</small>` : ""}`,
    details: `${recommended ? pickLabel(c) : ""}<a class="venuePhoto" href="#club/${c.id}"><img loading="lazy" src="/assets/${c.id}.webp" alt=""/>${t("More details", "更多資料")} →</a><p>${opening(c)} · ${c.id === "mw" ? t("Racket HK$50", "租拍 HK$50") : c.id === "sk" ? t("Racket HK$30 · verify", "租拍 HK$30 · 請確認") : t("Ask about rental", "租拍請查詢")}</p>${!active && rangeMode ? cardPrice(c) : ""}<button data-pick="${c.id}" aria-pressed="${selected.has(c.id)}">${selected.has(c.id) ? "✓ " : "+ "}${t("Compare", "比較")}</button>`,
  });

function render() {
  if ($("#sportResults")) return renderSports();
  refreshScores();
  sync();
  $("#quickAccess").setAttribute(
    "aria-pressed",
    state.access === "No membership required",
  );

  routes = origin ? journeys(origin, active ? plan : null) : {};
  $("#near").setAttribute("aria-pressed", !!origin);
  $("#near").textContent = origin
    ? (locale === "ja" ? "出発地 · " : t("From ", "由 ")) + originName(origin)
    : say("Travel from", "出發地點", "出発地");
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
  const applied =
    Object.keys(state).filter((k) => k !== "q" && k !== "sort" && state[k])
      .length +
    Number(!!browse.district) +
    Number(!!origin) +
    Number(active || !rangeMode);
  $("#refine").textContent =
    t("Filters", "篩選") + (applied ? " (" + applied + ")" : "");
  $("#filter").textContent =
    label("More filters", "更多篩選", "更多筛选", "詳細条件", "Más filtros") +
    (["area", "type", "size", "facility"].filter((k) => state[k]).length || "")
      .toString()
      .replace(/([1-4])/, " ($1)");
  $("#editPlayers").textContent = active
    ? plan.players + t(" players", " 人")
    : t("Players", "球員");
  $("#trip").textContent = active
    ? prettyDate(plan.date) + " · " + plan.time
    : say("Date & time", "日期時間", "日時");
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
      say(
        "Annual fees excluded. Your plan isn’t a reservation. Select the date and time again when booking with the club.",
        "估算不含年費。計劃並非預訂，向球會訂場時請重新選擇日期和時間。",
        "年会費別。計画だけでは予約は完了しません。クラブで予約する際に日時を再度選択してください。",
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

  const { area, type, access, size, facility } = state;
  const station = stationSearch(state.q || "");
  const q = station ? "" : state.q;
  finderState(station);
  const intent = searchKind(q || "");
  const sort = intent === "price" ? "Lowest price" : state.sort;
  sorting.value = sort || "";
  const suggestion = $("#suggestion");
  suggestion.replaceChildren();
  if (intent === "beginner") {
    suggestion.innerHTML = `<a href="#guide">${startLink()} →</a> <a href="#coaching">${t("Coaching", "教練")} →</a>`;
  } else if (!intent && q?.trim().length >= 2) {
    const code = matches(q.trim())[0];
    if (code) {
      const b = document.createElement("button");
      b.textContent =
        say(
          "Quickest courts from ",
          "從這裏出發，按車程排序 · ",
          "所要時間順に見る · ",
        ) +
        originName(code) +
        " →";
      b.onclick = () => {
        state.q = "";
        setOrigin(code);
        state.sort = "Quickest";
        directory();
      };
      suggestion.append(b);
    }
  }
  let list = clubs.filter(
    (c) =>
      (page !== "saved" || saved.has(c.id)) &&
      (!browse.district || browse.district === originalDistricts[c.id]) &&
      (!state.rain || ["pm", "tp", "gp", "mw"].includes(c.id)) &&
      (!area || [c.area, c.region].includes(area)) &&
      (!type || c.type.toLowerCase().includes(type.toLowerCase())) &&
      (!access || c.access === access) &&
      (!size ||
        c.size.includes(size.startsWith("Solo") ? "solo" : "full-size")) &&
      (!facility || c.features.includes(amenities.indexOf(facility))) &&
      (intent === "rental"
        ? ["mw", "sk"].includes(c.id)
        : intent === "public"
          ? c.access === "No membership required"
          : intent === "rain"
            ? ["pm", "tp", "gp", "mw"].includes(c.id)
            : intent === "beginner"
              ? ["mw", "gp", "tp", "sk"].includes(c.id)
              : true),
  );
  if (!intent && q)
    list = matchingRows(list, q.replace(/\bpadel\b/gi, ""), (c) =>
      venueIndex(c, "padel", [
        c.region === "Hong Kong Island" ? "HK Island" : "",
        searchTerms(raw.find((x) => x.id === c.id)),
        c.transit,
      ]),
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
    if (!sort) {
      const priority = (c) =>
        active && !Number.isFinite(scores[c.id].cost) ? 1 : 0;
      const difference = priority(a) - priority(b) || publicFirst(a, b);
      if (difference) return difference;
    }
    return origin && sort === "Quickest"
      ? routes[a.id].min - routes[b.id].min
      : sort === "Name A–Z"
        ? a.name.localeCompare(b.name)
        : Number(!Number.isFinite(price(a))) -
            Number(!Number.isFinite(price(b))) ||
          (price(a) - price(b)) * (sort === "Highest price" ? -1 : 1);
  });
  list = byStation(list, station);
  $("#count").textContent = zh
    ? list.length + " 個場地"
    : locale === "ja"
      ? list.length + " 施設"
      : locale === "es"
        ? list.length + (list.length === 1 ? " club" : " clubes")
        : list.length + " venue" + (list.length === 1 ? "" : "s");
  $("#all").disabled = list.length < 2;
  if (state.rain || !rangeMode || active) {
    const b = document.createElement("button");
    b.textContent =
      [
        state.rain && t("Rain cover", "遮雨"),
        active
          ? say("Game plan", "場次", "計画")
          : !rangeMode && periods[period],
      ]
        .filter(Boolean)
        .join(" · ") + " ×";
    b.onclick = () => {
      state.rain = false;
      period = "base";
      rangeMode = true;
      active = false;
      if (state.sort === "group") state.sort = "";
      directory();
    };
    $("#chips").append(b);
  }
  $("#accessNote").hidden = access !== "No membership required";
  $("#reset").hidden =
    !slot &&
    !browse.district &&
    !Object.values(state).some(Boolean) &&
    !origin &&
    !active &&
    rangeMode;
  $("#picks").innerHTML = active && list.length ? picks(list) : "";
  if (mapped) showMap(list, "padel");
  $("#grid").innerHTML =
    list
      .map((c) => card(c, !sort && !active && !state.rain && intent !== "rain"))
      .join("") ||
    `<section class="empty">${page === "saved" && !saved.size ? t("Tap a heart to save a court.", "按心形圖示收藏球場。") : t("No matches. Clear filters or try another area.", "沒有相符場地，請清除篩選或搜尋其他地區。")}</section>`;
  document.querySelectorAll("[data-pick]").forEach((b) => {
    b.disabled =
      selected.size === clubs.length && !selected.has(b.dataset.pick);
    b.onclick = () => {
      const id = b.dataset.pick;
      selected.has(id) ? selected.delete(id) : selected.add(id);
      refreshChoices();
      render();
      const pick = $('[data-pick="' + id + '"]');
      pick.closest("details").open = true;
      pick.focus({ preventScroll: true });
    };
  });

  paintWeather();
}
function price(c) {
  if (slot) return sessionCost(c, "padel", slot);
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
  $("#compare").onclick = () => {
    pair = [];
    compare();
  };
}
const closeBtn = () =>
  `${switcher()}<button class="close" aria-label="${t("Close details", "關閉")}" autofocus>${icon("X")}</button>`;
const compact = matchMedia("(max-width:680px)");
let pair = [];
function setupComparison(list) {
  const table = dialog.querySelector("table");
  const chooser = document.createElement("div");
  chooser.className = "pairSelect";
  dialog.querySelector(".swipe").replaceWith(chooser);
  const choices = [...new Set([...list, ...clubs])];
  if (pair.length !== 2) pair = list.slice(0, 2).map((c) => c.id);
  function paint() {
    const shown = compact.matches
      ? pair.map((id) => clubs.find((c) => c.id === id))
      : list;
    chooser.innerHTML = pair
      .map(
        (id, i) =>
          `<label>${say("Venue", "場地", "施設")} ${i + 1}<select>${choices.map((c) => `<option value="${c.id}" ${c.id === id ? "selected" : ""} ${c.id === pair[1 - i] ? "disabled" : ""}>${c.name}</option>`).join("")}</select></label>`,
      )
      .join("");
    for (const row of table.rows) {
      while (row.cells.length > 1) row.deleteCell(1);
      for (const c of shown) row.append(row.byClub.get(c.id));
    }
    chooser.querySelectorAll("select").forEach(
      (el, i) =>
        (el.onchange = () => {
          pair[i] = el.value;
          paint();
          chooser.querySelectorAll("select")[i].focus({ preventScroll: true });
        }),
    );
  }
  for (const row of table.rows)
    row.byClub = new Map(clubs.map((c, i) => [c.id, row.cells[i + 1]]));
  paint();
  compact.onchange = () => {
    if (table.isConnected) paint();
  };
}
function compare() {
  const list = [...selected]
    .map((id) => clubs.find((c) => c.id === id))
    .filter(Boolean);
  const rows = [
    [
      t("Hourly rate", "每小時收費"),
      (c) =>
        hourlyLabel(c) +
        (c.minutes ? t(" · 90 min required", " · 須訂90分鐘") : ""),
    ],
    [t("Membership", "會籍"), accessLine],
    [
      say("Racket hire", "租拍", "レンタルラケット"),
      (c) =>
        c.id === "mw"
          ? "HK$50"
          : c.id === "sk"
            ? "≈ HK$30 (2023)"
            : t("Ask the club", "請向場地查詢"),
    ],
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
  dialog.innerHTML = `${closeBtn()}<div class="body"><h2 id="venue">${t("Compare courts", "比較球場")}</h2><p>${t("HK$ per court per hour · peak times vary by venue", "每場每小時港幣收費，繁忙時段因場地而異")}</p><button id="share" class="primary">${t("Copy comparison link", "複製比較連結")}</button> <button id="expandCompare" aria-expanded="false">${t("More details", "更多資料")}</button><small class="swipe">${t("Swipe to compare venues →", "左右滑動比較場地 →")}</small><div class="scroll"><table><thead><tr><th></th>${clubs.map((c) => `<th><a href="#club/${c.id}">${c.name}</a></th>`).join("")}</tr></thead><tbody>${rows.map(([label, value], i) => `<tr class="${i >= 5 + Number(!!origin) + Number(active) ? "extra" : ""}"><th>${label}</th>${clubs.map((c) => `<td data-name="${c.name}">${value(c) || "—"}</td>`).join("")}</tr>`).join("")}</tbody></table></div></div>`;
  dialog.showModal();
  setupComparison(list);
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
    if (compact.matches) u.searchParams.set("compare", pair.join(","));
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
function setOrigin(code) {
  origin = code;
  try {
    if (code) localStorage.padelOrigin = code;
    else localStorage.removeItem("padelOrigin");
  } catch {}
  if (active) saveGame({ plan, origin, people, goal });
}
function renderSports() {
  $("#quickAccess").setAttribute("aria-pressed", browse.publicOnly);
  $("#pickleAccessNote").hidden = !browse.publicOnly;
  $("#pbStation").textContent = stationSearch(browse.q) ? browse.q : "MTR";
  $("#filter").textContent =
    label("More filters", "更多篩選", "更多筛选", "詳細条件", "Más filtros") +
    ([browse.indoor, browse.free, browse.shared].filter(Boolean).length
      ? " (" +
        [browse.indoor, browse.free, browse.shared].filter(Boolean).length +
        ")"
      : "");
  const applied = [
    browse.district,
    browse.publicOnly,
    browse.indoor,
    browse.free,
    browse.shared,
  ].filter(Boolean).length;
  $("#refine").textContent =
    t("Filters", "篩選") + (applied ? " (" + applied + ")" : "");
  const station = stationSearch(browse.q);
  finderState(station);
  const list = byStation(
    results(clubs, sport, station ? { ...browse, q: "" } : browse).filter(
      (c) => page !== "saved" || saved.has(c.id),
    ),
    station,
  );
  if (slot && !station && browse.sort === "Lowest price")
    list.sort(
      (a, b) => sessionCost(a, sport, slot) - sessionCost(b, sport, slot),
    );
  $("#clearSports").hidden = !(
    slot ||
    browse.q ||
    browse.district ||
    browse.publicOnly ||
    browse.free ||
    browse.indoor ||
    browse.shared ||
    browse.sort
  );
  $("#sportCount").textContent = label(
    list.length + " venue" + (list.length === 1 ? "" : "s"),
    list.length + " 個場地",
    list.length + " 个场地",
    list.length + " 施設",
    list.length + (list.length === 1 ? " club" : " clubes"),
  );
  $("#sportResults").innerHTML =
    list
      .map((c) =>
        venueCard(
          c,
          sport,
          heart,
          sport === "both" && c.padel
            ? {
                ...discovery(c),
                price: `${hourlyLabel(c, true)} <small>${t("per court per hour", "每場每小時")}</small>`,
                booking: slots(c, true),
                details: `<a href="#club/${c.id}">${t("More details", "更多資料")} →</a>`,
              }
            : discovery(c),
        ),
      )
      .join("") ||
    `<p class="empty">${page === "saved" && !saved.size ? t("Tap a heart to save a court.", "按心形圖示收藏球場。") : t("No matches. Clear filters or try another area.", "沒有相符場地，請清除篩選或搜尋其他地區。")}</p>`;
  $("#comparePickle").disabled = !list.length;
  $("#comparePickle").onclick = () => {
    const lines = list.flatMap((c) => {
      const row = (key, href, type, rate, access) =>
        `<tr><td><a href="${href}">${c.name} ↗</a><small>${sportNames()[key]} · ${tr(c.area)} · ${tr(type)}</small></td><td>${rate}</td><td>${access}</td></tr>`;
      const rows = [];
      if (sport === "both" && c.padel)
        rows.push(
          row(
            "padel",
            "#club/" + c.id,
            c.type,
            hourlyLabel(c, true),
            tr(c.access),
          ),
        );
      if (c.pickle)
        rows.push(
          row(
            "pickleball",
            c.pickle.url,
            c.pickle.type,
            c.pickle.price == null
              ? t("Check rate", "查詢價格")
              : t("From ", "由 ") + "HK$" + c.pickle.price,
            pickleAccess(c.pickle),
          ),
        );
      return rows;
    });
    sheet(
      t("Compare all", "全部比較"),
      `<div class="scroll"><table><thead><tr><th>${t("Courts", "球場")}</th><th>${t("per court per hour", "每場每小時")}</th><th>${label("Access", "入場", "入场", "利用条件", "Acceso")}</th></tr></thead><tbody>${lines.join("")}</tbody></table></div>`,
    );
  };
  if (mapped) showMap(list, sport);
  sync();
}
function bindSports() {
  const panel = $("#timePanel");
  const toggleTime = (open) => {
    panel.hidden = !open;
    $("#when").setAttribute("aria-expanded", open);
  };
  const date = $("#playDate"),
    time = $("#playTime"),
    duration = $("#playDuration"),
    error = $("#slotError");
  function refreshTimes() {
    date.min = today();
    for (const option of time.options)
      option.disabled = !validSlot(date.value, option.value, duration.value);
    if (time.selectedOptions[0]?.disabled) {
      const allowed = [...time.options].filter((o) => !o.disabled);
      time.value =
        allowed.find((o) => o.value >= time.value)?.value ||
        allowed.at(-1)?.value ||
        "";
    }
    error.hidden = !!time.value;
    $("#applySlot").disabled = !time.value;
  }
  for (const field of [date, time, duration]) field.onchange = refreshTimes;
  $("#when").onclick = () => {
    if (panel.hidden) {
      if (!slot || !validSlot(slot.date, slot.time, slot.duration)) {
        const next = suggestedStart();
        date.value = next.date;
        time.value = next.time;
        duration.value = slot?.duration || 60;
      } else {
        date.value = slot.date;
        time.value = slot.time;
        duration.value = slot.duration;
      }
      refreshTimes();
    }
    toggleTime(panel.hidden);
  };
  $("#applySlot").onclick = () => {
    const next = validSlot(
      $("#playDate").value,
      $("#playTime").value,
      $("#playDuration").value,
    );
    $("#slotError").hidden = !!next;
    if (!next) {
      refreshTimes();
      return;
    }
    slot = next;
    active = false;
    rangeMode = true;
    period = "base";
    if (state.sort === "group") state.sort = "";
    toggleTime(false);
    render();
    $("#when").focus({ preventScroll: true });
  };
  $("#clearSlot").onclick = () => {
    slot = null;
    toggleTime(false);
    render();
    $("#when").focus({ preventScroll: true });
  };

  const actions = $("#sportFilters");
  $(".matchSummary").append($("#sportOrder, [name=sort]"));
  actions.prepend($("#district"));
  $("#district").value = browse.district;
  $("#district").onchange = () => {
    browse.district = $("#district").value;
    render();
  };
  $("#refine").onclick = () => {
    const panel = $("#sportFilters");
    panel.hidden = !panel.hidden;
    $("#refine").setAttribute("aria-expanded", !panel.hidden);
    if (panel.hidden && $("#conditions")) {
      $("#conditions").hidden = true;
      $("#weather").setAttribute("aria-expanded", "false");
    }
  };

  for (const button of main.querySelectorAll("[data-sport]"))
    button.onclick = () => {
      const keepFilters = !$("#sportFilters").hidden;
      resetSports();
      if (sport === "padel") {
        browse.publicOnly = state.access === "No membership required";
        browse.q = state.q || "";
      } else if (button.dataset.sport === "padel") {
        if (browse.publicOnly) state.access = "No membership required";
        else if (state.access === "No membership required") delete state.access;
      }
      sport = button.dataset.sport;
      if (sport === "padel") state.q = browse.q;
      try {
        localStorage.padelSport = sport;
      } catch {}
      directory();
      if (keepFilters) $("#refine").click();
      document.title = $("h1").innerText.replace(/\n/g, " ") + " | Rally852";
      main
        .querySelector('[data-sport="' + sport + '"]')
        .focus({ preventScroll: true });
    };
  $("#mapToggle").onclick = () => {
    mapped = !mapped;
    $("#mapToggle").setAttribute("aria-pressed", mapped);
    if (!mapped) {
      clearMap();
      $("#courtMap").hidden = true;
    }
    render();
  };
}
function directory() {
  clearMap();
  const visibleIds =
    page === "saved"
      ? new Set(results(clubs, sport, {}).map((c) => c.id))
      : null;
  const otherSaved =
    page === "saved" &&
    sport !== "both" &&
    [...saved].some((id) => !visibleIds.has(id));
  const heading = label(
    "Find a court in <i>Hong Kong</i>",
    "搵香港球場",
    "找香港球场",
    "香港でコートを探す",
    "Busca pista en <i>Hong Kong</i>",
  );
  const bar =
    sportBar(sport, mapped) +
    (otherSaved
      ? `<button class="otherSaved" data-sport="both">${label("Show saved venues from both sports", "顯示兩項運動的收藏", "显示两项运动的收藏", "両方のお気に入りを表示", "Ver favoritos de ambos deportes")} →</button>`
      : "");
  const mapBox = `<div id="courtMap" role="region" aria-label="${mapLabel()}" hidden></div><div class="pinLegend">${sport !== "pickleball" ? sportIcon("padel") + "P · " + sportNames().padel : ""} ${sport !== "padel" ? sportIcon("pickleball") + "PB · " + sportNames().pickleball : ""}</div>`;
  main.innerHTML = `${page === "saved" ? banner(t("Saved courts", "收藏球場"), "", "articleHero") : banner(heading, `<form role="search">${icon("Search")}<input type="search" autocomplete="off" list="mtrOptions" aria-label="${placeholder()}" placeholder="${placeholder()}"><button aria-label="${t("Show results", "顯示結果")}">${icon("ArrowRight")}</button></form>${metroList()}`, "courtHero")}
<section class="wrap listing">${bar}${appointment(slot)}<p id="finderNote" hidden></p></section>${page === "courts" && sport !== "pickleball" ? featuredTournament(true) : ""}`;
  $("#district").insertAdjacentHTML(
    "afterend",
    `<button id="when" aria-label="${whenLabel()}" aria-controls="timePanel" aria-expanded="false">${icon("Clock")}<span>${slotLabel(slot)}</span></button>`,
  );
  if (sport !== "padel") {
    $(".listing").insertAdjacentHTML("beforeend", browseControls(mapBox));
    bindSports();
    $("#sportFilters").insertAdjacentHTML(
      "afterend",
      `<p class="caption" id="pickleAccessNote" hidden>${label("No paid membership needed. A free account may be required. Check the club’s guest fees before paying.", "毋須付費入會，可能需要免費帳戶。付款前請確認訪客費。", "无需付费入会，可能需要免费账户。付款前请确认访客费。", "有料会員登録は不要です。無料登録やゲスト料金は予約先でご確認ください。", "Sin cuota de socio. Puede hacer falta una cuenta gratuita. Comprueba el suplemento de visitante.")}</p>`,
    );
    $("#quickAccess").onclick = () => {
      browse.publicOnly = !browse.publicOnly;
      renderSports();
    };
    $("#filter").onclick = () => {
      const panel = $("#pickleExtra");
      panel.hidden = !panel.hidden;
      $("#filter").setAttribute("aria-expanded", !panel.hidden);
    };
    $("#pbPlayers").onclick = () => changePlan(null, "pickleball");
    $("#pbTime").onclick = () => {
      if ($("#timePanel").hidden) $("#when").click();
      $("#playDate").focus();
    };
    $("#pbStation").onclick = () => {
      sheet(
        "MTR",
        `<select id="pbStop" aria-label="MTR"><option value="">${t("All areas", "全部地區")}</option>${metroOptions()}</select>`,
      );
      const stop = $("#pbStop");
      stop.value = stationSearch(browse.q) ? browse.q : "";
      stop.onchange = () => {
        browse.q = stop.value;
        close();
        directory();
        $("#refine").click();
        $("#pbStation").focus();
      };
    };
    $("#weather").onclick = () => {
      $("#conditions").hidden = !$("#conditions").hidden;
      $("#weather").setAttribute("aria-expanded", !$("#conditions").hidden);
    };
    paintWeather();
    $("#clearSports").onclick = () => {
      slot = null;
      Object.assign(browse, {
        q: "",
        district: "",
        indoor: false,
        publicOnly: false,
        free: false,
        shared: false,
        sort: "",
      });
      directory();
      $("#refine").focus({ preventScroll: true });
    };
    const input = $(".hero input");
    if (input) {
      input.value = browse.q;
      input.oninput = () => {
        browse.q = input.value;
        renderSports();
      };
      input.form.onsubmit = (e) => {
        e.preventDefault();
        input.blur();
        $(".listing").scrollIntoView();
      };
    }
    for (const [id, key] of [
      ["indoors", "indoor"],
      ["freeOnly", "free"],

      ["shared", "shared"],

      ["sportOrder", "sort"],
    ]) {
      const el = $("#" + id),
        prop = el.tagName === "SELECT" ? "value" : "checked";
      el[prop] = browse[key];
      el.onchange = () => {
        browse[key] = el[prop];
        renderSports();
      };
    }
    return renderSports();
  }
  $(".listing").insertAdjacentHTML(
    "beforeend",
    `
<div id="sportFilters" class="browseControls" hidden><div class="controls">
<div class="tools"><select name="sort" aria-label="${tr("Sort by")}">${["Recommended", ...filters.at(-1)[3]].map((v, i) => `<option value="${i ? v : ""}">${tr(v)}</option>`).join("")}</select><button id="quickAccess">${tr("No membership required")}</button><button id="filter"></button></div>
<details class="planOptions" ${active || origin ? "open" : ""}><summary>${label("Travel, time & players", "交通、時間及人數", "交通、时间及人数", "移動・時間・人数", "Viaje, hora y jugadores")}</summary><div class="switch"><button id="near"></button><button id="trip"></button><button id="editPlayers"></button></div></details>
</div>
<div class="results"><button id="all">${t("Compare all", "全部比較")}</button><button id="weather" aria-controls="conditions" aria-expanded="false">${icon("CloudSun")}${t("Weather", "天氣")}</button></div>
</div><div class="matchSummary"><output id="count" aria-live="polite"></output><button id="reset">${t("Clear filters", "清除篩選")}</button></div><div id="suggestion" aria-live="polite"></div>
<p id="tripNote" class="caption" hidden></p><p id="accessNote" class="caption" hidden>${say("No club fee. Court hire still applies and a free booking account may be needed.", "毋須付會費，仍須支付場租，可能須註冊帳戶。", "入会費は不要です。コート料金や予約用アカウントが必要な場合があります。")}</p>
<div id="chips"></div><section id="conditions" hidden></section>
<div id="picks"></div>${mapBox}<div id="grid"></div><div id="choices" hidden></div><div id="last"></div><div class="sportLinks"><a href="#guide">${startLink()} →</a><a href="#equipment">${kitLabel()}</a><a href="#coaching">${coachLabel()}</a></div><p class="caption">${t("Times and cancellations are managed by each club. Availability opens on their site or by phone. Only confirmed facilities appear in filters.", "請到場地網站或致電查詢即時空檔及取消安排。篩選只列已確認設施。")}</p>
${page === "saved" ? "" : `<div class="upcoming"><h2>${t("Opening soon", "即將開幕")}</h2><h3>Padel Land · ${t("Sha Tin", "沙田")}</h3><p>${t("Six outdoor doubles courts · Belair Gardens, 52 Tai Chung Kiu Road. Playtomic lists the club as coming soon. Opening date and construction progress unconfirmed.", "沙田大涌橋路52號富豪花園，計劃設六個戶外雙打場。Playtomic 顯示即將開幕，工程進度及日期待公布。")}</p>${external(t("Check Playtomic", "查看 Playtomic"), "https://playtomic.com/clubs/padel-land-hong-kong")}<details><summary>${t("Other listings we’re checking", "其他待確認場地")}</summary><p>${external("X7 Padel", "https://court-sync.app/en/padel-club/x7-padel-hong-kong")} ${t("on Shui Mei Road in Yuen Long has no confirmed hours or booking details.", "位於元朗水尾路，開放時間及預訂方式待確認。")}</p></details></div>`}</section>`,
  );
  bindSports();

  $("#quickAccess").onclick = () => {
    state.access =
      state.access === "No membership required" ? "" : "No membership required";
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
    pair = [];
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
  $("#near").onclick = () => {
    sheet(
      t("Travelling from", "出發地點"),
      `<div id="stations"><input type="search" aria-label="${t("Search areas and MTR stations", "搜尋地區及港鐵站")}" placeholder="${t("Area, district or station", "地區、站名或代碼")}">${origin ? `<button id="unset">${t("Clear origin", "清除出發地點")}</button>` : ""}<select aria-label="${t("District", "地區")}"><option value="">${t("All 18 districts", "全部十八區")}</option></select><div class="stops"></div></div>`,
    );
    const choose = (code) => {
      setOrigin(code);
      state.sort = active ? "group" : code ? "Quickest" : "";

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
        .filter(([k]) => k !== "sort")
        .map(select)
        .join(
          "",
        )}</div><label class="rainCheck"><input id="rain" type="checkbox" ${state.rain ? "checked" : ""}> ${t("Rain cover", "遮雨")}</label>
<label class="priceMode">${say("Price period", "收費時段", "料金の時間帯")}<select id="rateMode">${Object.entries(
        {
          ...(active ? { game: say("Game plan", "場次", "計画") } : {}),
          range: say("All hourly rates", "全部時段", "全時間帯"),
          ...periods,
        },
      )
        .map(
          ([k, l]) =>
            `<option value="${k}" ${k === (active ? "game" : rangeMode ? "range" : period) ? "selected" : ""}>${l}</option>`,
        )
        .join("")}</select></label>
<p>${say("Weekday peak starts at 17:00 at AIRSIDE and Discovery Bay, 18:00 at Ma Wan. Weekends and holidays are peak all day at these three venues.", "平日繁忙時段由 AIRSIDE 及愉景灣 17:00、馬灣 18:00 開始。週末及假期全日繁忙。", "平日のピークはAIRSIDEとディスカバリーベイで17時、馬湾で18時から。週末・祝日は終日ピークです。")}</p><button class="primary" id="apply">${t("Show courts", "顯示場地")}</button>`,
    );
    $("#apply").onclick = () => {
      state.rain = $("#rain").checked;
      const mode = $("#rateMode").value;
      if (mode !== "game") {
        active = false;
        rangeMode = mode === "range";
        if (!rangeMode) slot = null;
        period = rangeMode ? "base" : mode;
        if (state.sort === "group") state.sort = "";
      }
      for (const el of document.querySelectorAll(".more select"))
        state[el.name] = el.value;
      close();
      directory();
      $("#refine").focus();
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
  document.querySelectorAll(".matchSummary select[name=sort]").forEach(
    (el) =>
      (el.onchange = () => {
        if (searchKind(state.q || "") === "price") {
          state.q = "";
          if ($(".hero input")) $(".hero input").value = "";
        }
        state[el.name] = el.value;
        render();
      }),
  );
  $("#weather").onclick = () => {
    const section = $("#conditions");
    section.hidden = !section.hidden;
    $("#weather").setAttribute("aria-expanded", !section.hidden);
  };
  $("#reset").onclick = () => {
    slot = null;
    browse.district = "";
    state = {};
    active = false;
    setOrigin("");
    rangeMode = true;
    period = "base";
    directory();
    $("#refine").focus();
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
  if ($("#sportResults")) {
    const observations = districts
      .map((d) => {
        const rain = weather.rainfall?.data.find((x) => x.place === d)?.max;
        return Number.isFinite(rain)
          ? `<tr><td>${tr(d)}</td><td>${rain} mm</td></tr>`
          : "";
      })
      .join("");
    if (observations)
      $("#conditions").insertAdjacentHTML(
        "beforeend",
        `<table><thead><tr><th>${t("Area", "地區")}</th><th>${t("District rain (1h)", "區內一小時雨量")}</th></tr></thead><tbody>${observations}</tbody></table>`,
      );
    return;
  }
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
  dialog.innerHTML = `<div class="photo"><img src="/assets/${c.id}.webp" alt="">${heart(c)}${closeBtn()}</div><div class="body"><small>${tr(c.area)}</small><h2 id="venue">${c.name}</h2>${accessLine(c)}${invitation(c)}<div class="links"><span id="inviteLink">${invite(c)}</span> ${photos(c)}</div>${partner(c.id)}<strong class="hours">${opening(c)}</strong><p>${tr(c.type)} · ${tr(c.size)}</p><h3>${t("Court hire", "場租")}</h3>${c.id === "mw" ? maWanRates(c) + `<p>${t("The price changes at 6pm on weekdays. Check Playbypoint to see if the offer applies on your date.", "平日晚上六時起按繁忙時段收費。請在 Playbypoint 確認優惠是否適用。")}</p>` : `<p>${rate(c)}${t(". ", "。")}${c.rate}</p>${tariff(c)}`}<small>${checked()}</small>${active ? `<div class="sail">${prettyDate(plan.date)} · ${plan.time} · ${plan.duration} min<br>${groupPrice(c, true)}</div>` : ""}
<h3>${t("First visit", "首次到訪")}</h3><p>${arrival(c)}</p><h3>${t("Membership and booking", "會籍及預訂")}</h3><p>${c.book}</p>${c.id === "pm" ? `<details id="schedule"><summary>${t("Open AIRSIDE booking calendar", "開啟 AIRSIDE 預訂日曆")}</summary><p>${t("Select Padel to check dates with Pick & Match. If asked to sign in, use the club link below.", "請選 Padel 查閱日期。如需登入，請用下方連結前往場地網站。")}</p></details>` : ""}<h3>${t("Getting there", "交通")}</h3>${itinerary(routes[c.id])}${routes[c.id]?.local ? "" : `<b>${c.transit}</b>`}<p>${c.address}</p>${routes[c.id]?.local ? "" : `<p>${c.travel}</p>`}${external(t("Walking time from my location", "從我的位置步行所需時間"), directions(c) + "&travelmode=walking")}
${arrivalInfo(c)}${travelCard(c, raw.find((x) => x.id === c.id).address, active ? `<strong>${statusFor(c)}</strong><p>${gameLine(c)}</p>` : cardPrice(c), directions(c), arrival(c))}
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
  $(".printButton").onclick = () => window.print();
  bindVisit(c);
  function wireInvite() {
    if ($("#editGame")) $("#editGame").onclick = () => changePlan(c);
    if ($("#booked"))
      $("#booked").onchange = (e) => {
        booked = e.target.checked ? bookingKey(c) : null;
        $(".gameInvite").outerHTML = invitation(c);
        $("#inviteLink").innerHTML = invite(c);
        $(".paper strong").textContent = statusFor(c);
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
    btn.textContent = splitLabel();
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
    const current = clubs.find((c) => currentRoute() === "club/" + c.id);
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
  `<div class="dock"><a href="#courts"></a><a href="#join"></a><a href="#saved"></a><a href="#guide"></a><button id="dockMore" aria-controls="nav"></button></div>`,
);

$("#dockMore").onclick = () => {
  window.scrollTo(0, 0);
  menu(true);
  $("#nav details:last-child").open = true;
  $("#nav details:last-child summary").focus({ preventScroll: true });
};
$("#menu").onclick = () => menu(!$("#nav").classList.contains("show"));
document.onkeydown = (e) => {
  if (e.key === "Escape") menu(false);
};
document.addEventListener("click", (e) => {
  const planner = e.target.closest("[data-pbplan]");
  if (planner) return changePlan(null, "pickleball", planner.dataset.pbplan);
  const b = e.target.closest("[data-save]");
  if (b) {
    let id = b.dataset.save;
    saved.has(id) ? saved.delete(id) : saved.add(id);
    if (page === "saved" && !saved.has(id)) {
      selected.delete(id);
    }
    try {
      localStorage.padelHK = JSON.stringify([...saved]);
    } catch {}
    document
      .querySelectorAll('[data-save="' + id + '"]')
      .forEach((el) => el.setAttribute("aria-pressed", saved.has(id)));
    total();
    if (page === "saved" && !dialog.open) directory();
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
function isCurrentLink(a) {
  return page === "home" ? a.getAttribute("href") === "/" : a.hash === "#" + page;
}
function route() {
  let [tool, section] = currentRoute().split("/");
  if (tool === "tools") {
    tool =
      {
        rotation: "local",
        budget: "local",
        rackets: "equipment",
        paddles: "equipment",
      }[section] || "rules";
    if (section === "paddles") section = "pickleball";
    if (section === "rackets" || section === "rules" || section === "scoring")
      section = "padel";
    history.replaceState(
      history.state,
      "",
      "#" + tool + (section ? "/" + section : ""),
    );
  }
  const hash = tool === "club" ? currentRoute() : tool;
  const club = clubs.find((c) => hash === "club/" + c.id);
  const hasSearch = [
    "sport",
    "date",
    "q",
    "find",
    "district",
    "day",
    "at",
    "from",
    "publicOnly",
    "free",
    "shared",
    "inside",
    "map",
    "compare",
    "invite",
    "booked",
    "sort",
    "mine",
    "order",
    "area",
    "type",
    "access",
    "facility",
    "size",
    "rain",
  ].some((k) => query.has(k));
  const next = club
    ? history.state?.from || "courts"
    : Object.hasOwn(pages, hash) || ["home", "join", "saved"].includes(hash)
      ? hash
      : hash || hasSearch
        ? "courts"
        : "home";
  // Directory preferences belong to the finder, not the calendar or guides.
  if (next === "events" && location.hash === "#events") {
    const url = new URL(locale === "zh" ? "/zh/events/" : "/events/", location.href);
    if (!["zh","en"].includes(locale)) url.searchParams.set("lang",locale);
    history.replaceState({cleanPage:"events"},"",url);
  } else if (!club && next !== "courts" && location.search.includes("sport=")) {
    const url = new URL(location.href);
    url.searchParams.delete("sport");
    history.replaceState(history.state,"",url);
  }
  if (dialog.open) {
    dialog.close();
    dialog.classList.remove("compare", "sheet");
    previous?.focus({ preventScroll: true });
  }
  if (next !== page) {
    clearMap();
    if ($("#grid, #sportResults")) scrollPositions[page] = window.scrollY;
    page = next;
    document
      .querySelectorAll("header a")
      .forEach((a) =>
        isCurrentLink(a)
          ? a.setAttribute("aria-current", "page")
          : a.removeAttribute("aria-current"),
      );
    if (page === "saved") {
      browse.q = "";
      state.q = "";
      selected = new Set([...selected].filter((id) => saved.has(id)));
    }
    if (page === "home") main.innerHTML = home();
    else if (page === "join") join(main);
    else if (pages[page])
      main.innerHTML =
        '<div class="reading wrap">' +
        convert(resources[page] || reading(page, pages)) +
        "</div>";
    else directory();
    if (pages[page]) enhance(page);
    if ($("#grid, #sportResults"))
      window.scrollTo(0, scrollPositions[page] || 0);
    else window.scrollTo(0, 0);
  } else if ($("#grid, #sportResults") && !club) {
    sync();
    if (page === "saved") render();
  }
  document.title =
    !location.hash && !history.state?.cleanPage && (defaultRoute || page === "home") ? initialTitle :
    (club?.name || $("h1").innerText.replace(/\n/g, " ")) + " | Rally852";
  document
    .querySelectorAll(".dock a")
    .forEach((a) => a.toggleAttribute("data-current", a.hash === "#" + page));
  if (
    ["coaching", "equipment", "rules"].includes(page) &&
    ["padel", "pickleball"].includes(section) &&
    !club
  ) {
    main.querySelector('[data-sport="' + section + '"]')?.click();
    document.getElementById("coach-" + section)?.scrollIntoView();
  }
  if (page === "local" && ["rotation", "budget"].includes(section)) {
    if (section === "budget")
      main.querySelector('[data-sport="padel"][aria-pressed=false]')?.click();
    document.getElementById(section)?.scrollIntoView();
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
  const extraOpen = $("#pickleExtra") && !$("#pickleExtra").hidden;
  const filtersOpen = $("#sportFilters") && !$("#sportFilters").hidden;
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
  resources = sportGuides(clubs, guides(clubs));
  if (document.body.dataset.place) resources.places = localPage(document.body.dataset.place,clubs).html;
  Object.assign(resources, shoppingPages(label));
  Object.assign(pages, resources);
  navigation();
  document
    .querySelectorAll("nav details")
    .forEach((d, i) => (d.open = activeMenus[i]));
  document.querySelectorAll("header a").forEach((a) => {
    if (isCurrentLink(a)) a.setAttribute("aria-current", "page");
  });
  if (page === "home") main.innerHTML = home();
  else if (page === "join") join(main);
  else if ($("#grid, #sportResults")) {
    directory();
    if (filtersOpen && $("#sportFilters")?.hidden) $("#refine").click();
    if (extraOpen && $("#pickleExtra")?.hidden) $("#filter").click();
    if (weatherOpen) {
      if ($("#sportFilters")?.hidden) $("#refine").click();
      $("#weather")?.click();
    }
  } else {
    main.querySelector(".articleHero")?.remove();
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
  $("#paddleFit")?.onchange?.();
  if (page === "ratings")
    for (const box of main.querySelectorAll(".sail"))
      if (box.querySelector("input:checked")) box.onchange?.();
  const club = clubs.find((c) => currentRoute() === "club/" + c.id);
  if (visible) {
    if (form?.elements.place)
      changePlan(club, "pickleball", form.elements.place.value);
    else if (form) {
      changePlan(club, "padel");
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
    $("#plan .venuePicker")?.refresh();
    if (form?.elements.place) $("#plan").oninput();
    else if (form) {
      $("#plan").elements.duration.onchange();
      $("#plan").elements.time.oninput();
    }

    $("#taxi")?.oninput?.();
    $("#dues")?.oninput?.();
  }
  document.title =
    (club?.name || $("h1").innerText.replace(/\n/g, " ")) + " | Rally852";
  window.scrollTo({ top: y, behavior: "instant" });
}
document.addEventListener("change", (e) => {
  if (e.target.matches(".languages")) changeLanguage(e.target.value);
});
navigation();
window.onpopstate = route;
total();
document.documentElement.classList.remove("starting");
route();
updateWeather();
function refreshCalendar() {
  if (page === "home") main.innerHTML = home();
  if (page === "join" && !main.contains(document.activeElement)) join(main);
  const body = $(".schedule tbody");
  if (!body) return;
  body.innerHTML = calendarRows();
  $(".eventFilters select").onchange();
}
scheduleFeatureUpdates(refreshCalendar);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) refreshCalendar();
});
setInterval(updateWeather, 600000);

for (const type of ["click", "auxclick"]) window.addEventListener(type, outbound);
