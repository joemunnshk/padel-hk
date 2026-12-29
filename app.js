import { partner } from "./partners.js";
import {
  today,
  quote,
  estimate,
  cover,
  membership,
  distance,
} from "./planner.js";
import { planFields, visit, bindVisit, coach } from "./visit.js";
import { clubs as raw } from "./clubs.js";
import { pages } from "./pages.js";
import { enrich, t, tr, zh, amenities } from "./data.js";
import { reading } from "./reading.js";
const clubs = raw.map(enrich),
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
  map,
  showMap = false,
  period = "base";
try {
  saved = new Set(JSON.parse(localStorage.padelHK || "[]"));
} catch {}
function enhance(page) {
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
const lang = $("#language");
if (zh) {
  document.documentElement.lang = "zh-Hant-HK";
  lang.textContent = "EN";
  document
    .querySelectorAll("nav a")
    .forEach(
      (a, i) =>
        (a.textContent = [
          "球場",
          "新手指南",
          "級別",
          "賽事",
          "職業球手",
          "歷史",
        ][i]),
    );
  $(".saved").childNodes[1].textContent = "收藏";
  $("footer span").textContent = "香港板式網球指南 · 2026年12月29日更新";
  $("#browse").textContent = "場地指南";
  $("#browse").href = "zh/";
  $("footer a:last-child").textContent = "資料來源";
  $(".skip").textContent = "跳至內容";
  $("#menu").ariaLabel = "選單";
}
lang.onclick = () => location.assign(localizedURL());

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
function localizedURL() {
  const url = new URL(location.href);
  url.searchParams.set("lang", zh ? "en" : "zh");
  return url.href;
}
let pos,
  active = false,
  plan = {
    date: today(),
    time: "18:00",
    duration: 60,
    players: 4,
    rackets: 0,
    balls: 0,
    guests: 0,
  };
for (const [key, , , values] of filters)
  if (values.includes(query.get(key))) state[key] = query.get(key);
state.q = query.get("q") || "";
state.rain = query.has("rain");
showMap = query.has("map");
selected = new Set(
  clubs
    .filter((c) => query.get("compare")?.split(",").includes(c.id))
    .slice(0, 3)
    .map((c) => c.id),
);
if (["base", "peak", "weekend"].includes(query.get("period")))
  period = query.get("period");
if (query.has("date")) {
  const form = document.createElement("div");
  form.innerHTML = planFields(plan);
  for (const input of form.firstElementChild.elements)
    if (input.name) input.value = query.get(input.name) || "";
  if (
    form.firstElementChild.checkValidity() &&
    [...form.querySelectorAll("select")].every((el) => el.value)
  )
    applyPlan(form.firstElementChild);
}
function applyPlan(form) {
  for (const [key, value] of new FormData(form))
    plan[key] = typeof plan[key] === "number" ? Number(value) : value;
  active = true;
}
function sync() {
  const url = new URL(location.href);
  for (const key of [...filters.map((f) => f[0]), "q", "rain"])
    url.searchParams.delete(key);
  for (const [k, v] of Object.entries({
    ...state,
    period: period === "base" ? "" : period,
    map: showMap,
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
  dialog.classList.add("compare", "sheet");
  dialog.innerHTML =
    closeBtn + `<div class="body"><h2 id="venue">${title}</h2>${html}</div>`;
  dialog.showModal();
  dialog.scrollTop = 0;
  $(".close").onclick = close;
}
function changePlan(c) {
  sheet(t("Plan a game", "計劃訂場"), planFields(plan));
  $("#plan").onsubmit = (e) => {
    e.preventDefault();
    applyPlan(e.currentTarget);
    dialog.close();
    dialog.classList.remove("compare", "sheet");
    if ($("#grid")) directory();
    else sync();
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
const periods = {
  base: t("Off-peak / from", "非繁忙／起價"),
  peak: t("Weekday peak", "平日繁忙"),
  weekend: t("Weekend / PH", "週末／假期"),
};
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

const checked = t("Rates checked 29 Dec 2026", "2026年12月29日核對收費");
const directions = (c) =>
  "https://www.google.com/maps/dir/?api=1&destination=" +
  encodeURIComponent(raw.find((r) => r.id === c.id).address + ", Hong Kong");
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
const card = (
  c,
) => `<article><a href="#club/${c.id}"><div class="photo"><img src="assets/${c.id}.webp" alt="" width="960" height="560"><span>${icon(c.type === "Indoor" ? "Warehouse" : c.type === "Outdoor" ? "Sun" : "CloudSun")}${tr(c.type)}</span></div>
<div class="copy"><small>${icon("MapPin")}${tr(c.area)} · ${tr(c.region)}${pos ? " · " + distance(c, pos).toFixed(1) + " km" : ""}</small><h3>${c.name} ${icon("ArrowUpRight")}</h3><p><span class="mobileType">${tr(c.type)} · </span>${tr(c.size)} · ${tr(c.access)}</p>${state.rain ? `<small>${cover(c)}</small>` : ""}<small class="hours">${icon("Clock")}${opening(c)}</small><div class="cost">${active ? memberRate(c) + estimate(c, plan) : c.id === "mw" ? `<div class="miniRate">${rate(c)}<small>${band(c)} · ${t("Offer", "優惠")}</small></div>` + maWanRates(c) : `${rate(c)}<small>${band(c)}</small><small>${c.id === "gp" ? "" : note(c)}</small>`}</div></div></a>${heart(c)}<div class="pair"><button data-pick="${c.id}" aria-pressed="${selected.has(c.id)}">${selected.has(c.id) ? "✓ " : "+ "}${t("Compare", "比較")}</button>${slots(c)}</div></article>`;
const normal = (s) => s.toLowerCase().replace(/[’'\s+.-]/g, "");
function render() {
  sync();
  $("#rain").setAttribute("aria-pressed", !!state.rain);
  $("#near").setAttribute("aria-pressed", !!pos);
  $("#filter").textContent =
    t("Filters", "篩選") +
    (["area", "type", "size", "facility"].filter((k) => state[k]).length || "")
      .toString()
      .replace(/([1-4])/, " ($1)");
  $("#trip").textContent = active
    ? plan.date.slice(5) + " · " + plan.time + " · " + plan.duration + " min"
    : t("Plan a game", "計劃訂場");
  $("#trip").setAttribute("aria-pressed", active);
  $("#tripNote").hidden = !active && !pos;
  $("#tripNote").textContent = [
    active &&
      t(
        "Estimated session costs · annual fees excluded. Select an hourly tab to exit.",
        "估算全節費用，不含年費。選取時段返回每小時收費。",
      ),
    pos &&
      t(
        "Straight-line distance. Compare Google Maps transit times in each listing.",
        "直線距離，請按場地查看 Google 地圖交通時間。",
      ),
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
            c.aliases,
            c.address,
            c.transit,
          ].join(" "),
        ).includes(normal(q.replace(/\bpadel\b/gi, "")))),
  );
  list.sort((a, b) =>
    pos
      ? distance(a, pos) - distance(b, pos)
      : sort === "Name A–Z"
        ? a.name.localeCompare(b.name)
        : Number(!price(a)) - Number(!price(b)) ||
          (price(a) - price(b)) * (sort === "Highest price" ? -1 : 1),
  );
  $("#count").textContent = zh
    ? list.length + " 個場地"
    : list.length + " venue" + (list.length === 1 ? "" : "s");
  $("#accessNote").hidden = access !== "No membership required";
  $("#reset").hidden = !Object.values(state).some(Boolean) && !pos && !active;
  $("#grid").innerHTML =
    list.map(card).join("") ||
    `<section class="empty">${page === "saved" && !saved.size ? t("Tap a heart to save a court.", "按心形圖示收藏球場。") : t("No matches. Clear filters or try another area.", "沒有相符場地，請清除篩選或搜尋其他地區。")}</section>`;
  document.querySelectorAll("[data-pick]").forEach((b) => {
    b.disabled = selected.size === 3 && !selected.has(b.dataset.pick);
    b.onclick = () => {
      const id = b.dataset.pick;
      selected.has(id) ? selected.delete(id) : selected.add(id);
      refreshChoices();
      render();
      $('[data-pick="' + id + '"]').focus({ preventScroll: true });
    };
  });
  drawMap(list);
  paintWeather();
}
function price(c) {
  if (!active) return hourly(c);
  const q = quote(c, plan);
  return q.total ?? q.floor;
}
function pricePin(c) {
  if (!active) return hourly(c) ? money(c) : null;
  const q = quote(c, plan);
  return q.total ? "≈$" + q.total : q.floor ? "$" + q.floor + "+" : null;
}
function drawMap(list) {
  map?.remove();
  map = null;
  const box = $("#map");
  box.hidden = !showMap || !list.length;
  if (box.hidden) return;
  if (!window.L) {
    box.textContent = t(
      "Map unavailable. Use Directions in a listing.",
      "地圖未能載入，請使用場地內的路線連結。",
    );
    return;
  }
  map = L.map(box, { scrollWheelZoom: false }).fitBounds(
    list.map((c) => c.coords),
    { padding: [48, 48], maxZoom: 15 },
  );
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution:
      '© <a href="https://openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(map);
  for (const c of list)
    L.marker(c.coords, {
      title: c.name,
      alt: c.name,
      icon: L.divIcon({
        className: "pin",
        iconSize: [72, 29],
        html: pricePin(c) || t("Ask club", "請查詢"),
      }),
    })
      .addTo(map)
      .bindPopup(
        `<b>${c.name}</b><br>${active ? estimate(c, plan) : rate(c)}<br>${c.transit}<br><a href="#club/${c.id}">${t("Details", "詳情")}</a> · ${external(t("Travel time", "交通時間"), directions(c))}`,
      );
}
function refreshChoices() {
  $("#choices").hidden = !selected.size;
  $("#choices").innerHTML =
    `<button id="compare" ${selected.size < 2 ? "disabled" : ""}>${selected.size === 1 ? t("Select one more", "請再選一個") : t("Compare", "比較") + " (" + selected.size + "/3)"}</button><button id="clear">${t("Clear", "清除")}</button>`;
  $("#clear").onclick = () => {
    selected.clear();
    refreshChoices();
    render();
  };
  $("#compare").onclick = compare;
}
const closeBtn = `<button class="close" aria-label="${t("Close details", "關閉")}" autofocus>${icon("X")}</button>`;
function compare() {
  const list = clubs.filter((c) => selected.has(c.id));
  const rows = [
    ...(active
      ? [
          [
            plan.date + " " + plan.time + " · " + plan.duration + " min",
            (c) => estimate(c, plan),
          ],
        ]
      : []),
    [t("Rain cover", "遮雨設施"), cover],
    [t("Membership cost", "會費"), membership],
    [
      t("Transit times", "交通時間"),
      (c) =>
        external(
          t("Google Maps", "Google 地圖"),
          directions(c) + "&travelmode=transit",
        ),
    ],
    [t("Opening hours", "開放時間"), opening],
    ...Object.entries(periods).map(([k, label]) => [
      label,
      (c) => money(c, k) + "<small>" + band(c, k) + "</small>",
    ]),
    [t("Rate notes", "收費備註"), note],
    [t("Membership", "會籍"), (c) => tr(c.access)],
    [t("Court type", "場地"), (c) => tr(c.type) + " · " + tr(c.size)],
    [t("Size", "大小"), dims],
    [t("Transit", "交通"), (c) => c.transit],
    [t("Facilities", "設施"), features],
    [t("Equipment", "器材"), (c) => c.gear],

    [t("Booking", "預約"), slots],
  ];
  dialog.classList.add("compare");
  dialog.innerHTML = `${closeBtn}<div class="body"><h2 id="venue">${t("Compare courts", "比較球場")}</h2><p>${t("HK$ per court per hour · peak times vary by venue", "每場每小時港幣收費，繁忙時段因場地而異")}</p><button id="share" class="primary">${t("Copy comparison link", "複製比較連結")}</button><div class="scroll"><table><thead><tr><th></th>${list.map((c) => `<th><a href="#club/${c.id}">${c.name}</a></th>`).join("")}</tr></thead><tbody>${rows.map(([label, value]) => `<tr><th>${label}</th>${list.map((c) => `<td data-name="${c.name}">${value(c) || "—"}</td>`).join("")}</tr>`).join("")}</tbody></table></div></div>`;
  dialog.showModal();
  $("#share").onclick = async (e) => {
    const u = new URL(location.href);
    u.hash = "compare";
    try {
      await navigator.clipboard.writeText(u.href);
      $("#share").textContent = t("Copied", "已複製");
    } catch {
      prompt(t("Copy this link", "複製此連結"), u.href);
    }
  };
  $(".close").onclick = close;
}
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
    )}</div><div class="results"><h2 id="count" aria-live="polite"></h2><button id="reset">${t("Clear filters", "清除篩選")}</button><button id="weather" aria-controls="conditions" aria-expanded="false">${icon("CloudSun")}${t("Weather", "天氣")}</button></div><button id="trip"></button><button id="near">${t("Nearest", "最近")}</button><button id="rain">${t("Rain cover", "遮雨")}</button><button id="mapToggle" aria-pressed="${showMap}">${icon("MapPin")} ${t("Map", "地圖")}</button></div>
<p id="tripNote" class="caption" hidden></p><div class="tools"><button id="filter"></button>${filters.map(select).join("")}<details class="pricingHelp"><summary>${t("Peak hours", "繁忙時段")}</summary><p>${t("Peak hours start at 17:00 at AIRSIDE and Discovery Bay, and 18:00 at Ma Wan. All three charge peak rates all day on weekends and public holidays.", "AIRSIDE 及愉景灣平日 17:00 起、馬灣 18:00 起為繁忙時段。三個場地於週末及公眾假期全日收取繁忙時段費用。")}</p></details></div><p id="accessNote" class="caption" hidden>${t("No membership required means you can book without paying a club membership fee. You may still need a booking account and must pay for court hire.", "毋須入會即無需支付會費即可訂場。仍須支付場租，亦可能需要註冊預訂帳戶。")}</p>
<section id="conditions" hidden></section><div id="map" hidden></div>
<div id="grid"></div><div id="choices" hidden></div><p class="caption">${t("Times and cancellations are managed by each club. Availability opens on their site or by phone. Only confirmed facilities appear in filters.", "請到場地網站或致電查詢即時空檔及取消安排。篩選只列已確認設施。")}</p>
${page === "saved" ? "" : `<div class="upcoming"><h2>${t("Opening soon", "即將開幕")}</h2><h3>Padel Land · ${t("Sha Tin", "沙田")}</h3><p>${t("Six outdoor doubles courts · Belair Gardens, 52 Tai Chung Kiu Road. Playtomic lists the club as coming soon. Opening date and construction progress unconfirmed.", "沙田大涌橋路52號富豪花園，計劃設六個戶外雙打場。Playtomic 顯示即將開幕，工程進度及日期待公布。")}</p>${external(t("Check Playtomic", "查看 Playtomic"), "https://playtomic.com/clubs/padel-land-hong-kong")}<details><summary>${t("Other listings we’re checking", "其他待確認場地")}</summary><p>${external("X7 Padel", "https://court-sync.app/en/padel-club/x7-padel-hong-kong")} ${t("on Shui Mei Road in Yuen Long has no confirmed hours or booking details.", "位於元朗水尾路，開放時間及預訂方式待確認。")}</p></details></div>`}</section>`;
  $("#trip").onclick = () => changePlan();
  $("#rain").onclick = () => {
    state.rain = !state.rain;
    render();
  };
  $("#near").onclick = () => {
    if (pos) {
      pos = null;
      render();
      return;
    }
    const btn = $("#near");
    const fail = () => {
      btn.disabled = false;
      btn.textContent = t("Nearest", "最近");
      $("#tripNote").hidden = false;
      $("#tripNote").textContent = t(
        "Location unavailable. Allow location access or choose an area.",
        "未能定位。請允許位置存取或選地區。",
      );
    };
    if (!navigator.geolocation) return fail();
    btn.disabled = true;
    btn.textContent = t("Locating…", "定位中");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (!btn.isConnected) return;
        pos = coords;
        btn.disabled = false;
        btn.textContent = t("Nearest", "最近");
        render();
      },
      () => {
        if (btn.isConnected) fail();
      },
      { timeout: 10000 },
    );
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
        if (el.name === "sort") pos = null;
        state[el.name] = el.value;
        render();
      }),
  );
  document.querySelectorAll("[data-time]").forEach(
    (el) =>
      (el.onclick = () => {
        active = false;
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
  $("#mapToggle").onclick = () => {
    showMap = !showMap;
    $("#mapToggle").setAttribute("aria-pressed", showMap);
    render();
  };
  $("#reset").onclick = () => {
    state = {};
    pos = null;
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
function detail(c) {
  const report =
    "https://github.com/joemunnshk/padel-hk/issues/new?" +
    new URLSearchParams({
      title: c.name + " · " + t("Listing correction", "場地資料更正"),
      body: t(
        "What changed? Please include a source link and date. This report is public.",
        "請提供更正資料、來源及日期。內容將公開。",
      ),
    });
  dialog.innerHTML = `<div class="photo"><img src="assets/${c.id}.webp" alt="">${heart(c)}${closeBtn}</div><div class="body"><small>${tr(c.area)}</small><h2 id="venue">${c.name}</h2>${partner(c.id)}<strong class="hours">${opening(c)}</strong><p>${tr(c.type)} · ${tr(c.size)} · ${tr(c.access)}</p><h3>${t("Court hire", "場租")}</h3>${c.id === "mw" ? maWanRates(c) + `<p>${t("The price changes at 6pm on weekdays. Check Playbypoint to see if the offer applies on your date.", "平日晚上六時起按繁忙時段收費。請在 Playbypoint 確認優惠是否適用。")}</p>` : `<p>${rate(c)}${t(". ", "。")}${c.rate}</p>${tariff(c)}`}<small>${checked}</small>${active ? `<div class="sail">${plan.date} · ${plan.time} · ${plan.duration} min<br>${estimate(c, plan)}</div>` : ""}
<h3>${t("Membership and booking", "會籍及預訂")}</h3><p>${c.book}</p>${c.id === "pm" ? `<details id="schedule"><summary>${t("Open AIRSIDE booking calendar", "開啟 AIRSIDE 預訂日曆")}</summary><p>${t("Select Padel to check dates with Pick & Match. If asked to sign in, use the club link below.", "請選 Padel 查閱日期。如需登入，請用下方連結前往場地網站。")}</p></details>` : ""}<h3>${t("Getting there", "交通")}</h3><b>${c.transit}</b><p>${c.address}</p><p>${c.travel}</p>${external(t("Walking time from my location", "從我的位置步行所需時間"), directions(c) + "&travelmode=walking")}
${visit(c, plan, directions(c))}<h3>${t("At the court", "場地資料")}</h3><p>${dims(c)} · ${c.id === "pm" ? t("Ceiling height unconfirmed", "樓底高度待確認") : c.type.includes("covered") ? t("Roof clearance unconfirmed", "上蓋高度待確認") : t("Open air", "露天")}</p><p>${features(c)}</p><p>${c.extra}</p>
<h3>${t("Equipment", "租借器材")}</h3><p>${c.gear}</p><h3>${t("Cancellations", "取消預約")}</h3><p>${c.policy}</p>
${c.phone ? `<a href="tel:+852${c.phone}">${icon("Phone")} +852 ${c.phone.slice(0, 4)} ${c.phone.slice(4)}</a>` : ""}
<div class="links">${c.sources.map(([label, url]) => external(tr(label), url)).join(" ")} <a href="${zh ? "zh/" : ""}courts/${c.slug}/">${t("Full venue page", "場地專頁")}</a> ${external(t("Report incorrect information", "報告資料錯誤"), report)}</div></div>
<div class="actions">${external(t("Directions", "路線"), directions(c))}${slots(c)}</div>`;
  bindVisit(c);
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
    link.hash.startsWith("#club/") &&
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
function route() {
  const hash = location.hash.slice(1),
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
    map?.remove();
    map = null;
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
        '<div class="reading wrap">' + reading(page, pages) + "</div>";
    else directory();
    if (pages[page]) enhance(page);
    window.scrollTo(0, 0);
  } else if ($("#grid") && !club) {
    sync();
    if (page === "saved") render();
  }
  document.title =
    (club?.name || $("h1").innerText.replace(/\n/g, " ")) + " | Padel HK";
  if (club) detail(club);
  else if (hash === "compare" && selected.size >= 2) compare();
}
window.onpopstate = route;
total();
route();
updateWeather();
setInterval(updateWeather, 600000);
