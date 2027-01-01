import { priceVenue, pickleRate, feeDetails } from "./pickle-prices.js";
import {languages,picklePath} from "./place-paths.js";
import { buyingGuide } from "./gear.js";
import { reviewAccess } from "./pickle-access.js";
import { matchingRows, searchIndex } from "./court-search.js";
import { locations } from "./pickle-venues.js";
import { locale, t, tr } from "./data.js";

// Keep proper names and booking URLs separate from the translated labels.
export const label = (en, zh, cn, ja, es) =>
  ({ zh, "zh-CN": cn, ja, es })[locale] || en;
export const sportNames = () => ({
  padel: label("Padel", "板式網球", "板式网球", "パデル", "Pádel"),
  pickleball: label(
    "Pickleball",
    "匹克球",
    "匹克球",
    "ピックルボール",
    "Pickleball",
  ),
  both: label("Both", "全部", "全部", "両方", "Ambos"),
});
export function sportIcon(key) {
  if (key === "both") return "";
  const padel = key === "padel";
  return `<svg class="sportIcon" aria-hidden="true" viewBox="0 0 36 36" fill="currentColor"><g transform="rotate(37 17 18)">
 <rect x="14.5" y="19" width="5" height="16" rx="1.5"/>
 ${padel ? '<path d="M17 25Q6 19 6 11a11 10 0 0 1 22 0q0 8-11 14"/><path stroke="#c3f134" stroke-width="2.4" stroke-dasharray="2.5 2.5" d="M11 7h13M11 12h13M13 17h8"/>' : '<rect x="7" y="1" width="20" height="22" rx="5"/><path stroke="#62d4ff" stroke-width="4" d="M7 15h20"/>'}
 </g><circle cx="27" cy="27" r="7.4" fill="${padel ? "#c3f134" : "#ffac56"}" stroke="#073930" stroke-width="1.6"/>
 ${padel ? '<path d="M21 24q8-1 9 9" fill="none" stroke="#436718" stroke-width="1.6"/>' : '<path d="M24 24h6m-6 6h6" stroke="#523311" stroke-width="3" stroke-linecap="round" stroke-dasharray=".1 5.9"/><circle cx="27" cy="27" r="1.5" fill="#523311"/>'}</svg>`;
}
export function sportButtons(sport, both = true) {
  return `<div role="group" class="sports">${Object.entries(sportNames())
    .filter(([k]) => both || k !== "both")
    .map(
      ([k, v]) =>
        `<button data-sport="${k}" aria-pressed="${k === sport}">${sportIcon(k)}${v}</button>`,
    )
    .join("")}</div>`;
}
const nativeDistricts = {
  "Central and Western": "中西",
  Eastern: "東",
  Islands: "離島",
  "Kowloon City": "九龍城",
  "Kwai Tsing": "葵青",
  "Kwun Tong": "觀塘",
  North: "北",
  "Sai Kung": "西貢",
  "Sha Tin": "沙田",
  "Sham Shui Po": "深水埗",
  Southern: "南",
  "Tai Po": "大埔",
  "Tsuen Wan": "荃灣",
  "Tuen Mun": "屯門",
  "Wan Chai": "灣仔",
  "Wong Tai Sin": "黃大仙",
  "Yau Tsim Mong": "油尖旺",
  "Yuen Long": "元朗",
};
export const districts = Object.keys(nativeDistricts);
export const districtName = (d) =>
  ["zh", "zh-CN"].includes(locale) ? tr(nativeDistricts[d] + "區") : d;
export const originalDistricts = {
  mw: "Tsuen Wan",
  gp: "Tai Po",
  db: "Islands",
  pm: "Kowloon City",
  tp: "Eastern",
  sk: "Sai Kung",
  212: "Southern",
  city: "Eastern",
  pod: "Kwun Tong",
};
const arena =
  "https://www.lcsd.gov.hk/en/facilities/facilitieslist/landsports/sportscentres/opening_up_arena.html";
const outdoor =
  "https://www.lcsd.gov.hk/en/facilities/facilitieslist/landsports/freeoutdoor/opening_up_badminton_courts.html";
const free = () => label("Free", "免費", "免费", "無料", "Gratis");
function moreCourts() {
  const walk = label(
    "Walk in · first come, first served",
    "即場使用，先到先得",
    "现场使用，先到先得",
    "予約不要・先着順",
    "Sin reserva, por orden de llegada",
  );
  const notes = {
    arena: label(
      "SmartPLAY · check pickleball sessions before booking",
      "SmartPLAY · 先查匹克球時段",
      "SmartPLAY · 先查匹克球时段",
      "SmartPLAYでピックルボール枠を確認",
      "Consulta los turnos de pickleball en SmartPLAY",
    ),
    reserve: label(
      "Reserve via SmartPLAY",
      "於 SmartPLAY 預約",
      "在 SmartPLAY 预约",
      "SmartPLAYで予約",
      "Reserva en SmartPLAY",
    ),
    lines:
      walk +
      " · " +
      label(
        "Lines only, bring a net",
        "只有場線，自備球網",
        "只有场线，自备球网",
        "ラインのみ、ネット持参",
        "Solo líneas, trae red",
      ),
    walk,
  };
  return locations.map(
    ([slug, name, area, district, lat, lng, kind, address, booking]) => {
      const publicCourt = !!notes[kind],
        isArena = kind === "arena";
      return {
        id: "pb-" + slug,
        name,
        area,
        district,
        aliases: slug,
        coords: [lat, lng],
        address: address || name + ", " + area,
        pickle: {
          type: isArena || kind === "in" ? indoor : "Outdoor",
          public: publicCourt,
          price: publicCourt && !isArena ? 0 : undefined,
          note:
            notes[kind] ||
            label(
              "Confirm availability before travelling",
              "出發前先確認場地",
              "出发前先确认场地",
              "出発前に空きを確認",
              "Confirma disponibilidad antes de ir",
            ),
          url: publicCourt
            ? isArena
              ? arena
              : outdoor
            : booking ||
              "https://pickle.hk/en/courts/" + encodeURIComponent(slug),
          action: publicCourt ? "LCSD ↗" : !booking ? "Pickle HK ↗" : null,
        },
      };
    },
  );
}
export const kitLabel = () => label("Gear", "裝備", "装备", "用具", "Material");
export const coachLabel = () =>
  label("Coaches", "教練", "教练", "コーチ", "Entrenadores");
export const mapLabel = () => label("Map", "地圖", "地图", "地図", "Mapa");
export const sportLinks = () =>
  `<a href="#equipment">${kitLabel()}</a><a href="#coaching">${coachLabel()}</a>`;
const member = () => label("Members", "會員", "会员", "会員", "Socios");
const included = () =>
  label(
    "Basic paddles and balls included",
    "包基本球拍及球",
    "含基本球拍和球",
    "基本パドル・ボール込み",
    "Palas básicas y pelotas incluidas",
  );
const indoor = "Indoor";
const court212 = "https://212hk.com/book-a-court/";
const dink = "https://www.dinkhk.com/en/book-now.php";
const academy =
  "https://www.theoneacademy.net/padel-and-pickleball-at-go-park-sai-sha";
const lessons = "https://212hk.com/lessons/";
export function venues(clubs) {
  const shared = {
    db: {
      count: 2,
      type: "Outdoor",
      note: label(
        "Check member and guest terms",
        "查看會員及訪客條款",
        "查看会员及访客条款",
        "会員・ゲスト条件を確認",
        "Consulta condiciones para socios e invitados",
      ),
    },
    mw: {
      count: 2,
      type: "Outdoor",
      note: label(
        "Select Pickleball in Playbypoint. No park ticket needed.",
        "在 Playbypoint 選匹克球，毋須樂園門票。",
        "在 Playbypoint 选匹克球，无须乐园门票。",
        "Playbypointでピックルボールを選択。入園券不要。",
        "Elige Pickleball en Playbypoint. No necesitas entrada al parque.",
      ),
    },
    gp: {
      public: true,
      source: "https://www.hk01.com/即時體育/1093608",
      count: 6,
      type: "Outdoor",
      note: label(
        "Select Pickleball in GO PARK Sports. Confirm the rate before paying.",
        "在 GO PARK Sports 選匹克球，付款前確認價格。",
        "在 GO PARK Sports 选匹克球，付款前确认价格。",
        "GO PARK Sportsでピックルボールを選び、料金を確認。",
        "Elige Pickleball en GO PARK Sports y confirma el precio.",
      ),
    },
    pm: {
      price: 600,
      type: indoor,
      public: true,
      note: member() + " · HK$290–390",
    },
  };
  const base = clubs.map((c) => ({
    ...c,
    padel: true,
    pickle: shared[c.id] && { ...shared[c.id], url: c.url },
  }));
  const extra = [
    {
      id: "212",
      name: "212HK",
      area: "Wong Chuk Hang",
      address: "15–16/F, S22, 22 Heung Yip Road, Wong Chuk Hang",
      coords: [22.24799, 114.16578],
      aliases: "黃竹坑 黄竹坑",
      pickle: {
        count: 4,
        url: court212,
        price: 450,
        public: true,
        note:
          member() +
          " · HK$350+ · " +
          label(
            "Evening rates vary",
            "晚間另計",
            "晚间另计",
            "夜間別料金",
            "Tarifa nocturna variable",
          ),
      },
    },
    {
      id: "city",
      name: "Dink City",
      area: "Quarry Bay",
      address: "4/F, Kodak House 1, 321 Java Road, Quarry Bay",
      coords: [22.29262, 114.20672],
      aliases: "鰂魚涌 鲗鱼涌",
      pickle: {
        count: 5,
        url: dink,
        price: 480,
        public: true,
        note: member() + " · HK$380+ · " + included(),
      },
    },
    {
      id: "pod",
      name: "Dink Pod",
      area: "Kwun Tong",
      address: "Unit G, 19/F, Legend Tower, 7 Shing Yip Street, Kwun Tong",
      coords: [22.31092, 114.22631],
      aliases: "觀塘 观塘",
      pickle: {
        count: 2,
        url: "https://dinkpod.com.hk/",
        note: label(
          "Sign in to Hurdl to check your slot.",
          "登入 Hurdl 查看時段。",
          "登录 Hurdl 查看时段。",
          "Hurdlにログインして確認。",
          "Consulta horarios en Hurdl.",
        ),
      },
    },
  ];
  for (const c of extra) c.pickle.type = indoor;
  return [...base, ...extra]
    .map((c) => ({ ...c, district: originalDistricts[c.id] }))
    .concat(moreCourts())
    .map(reviewAccess).map(priceVenue);
}
export function matchesSport(c, sport) {
  return sport === "both" || (sport === "padel" ? !!c.padel : !!c.pickle);
}
function directoryControls() {
  const all = label(
    "All districts",
    "全部地區",
    "全部地区",
    "全地区",
    "Todos los distritos",
  );
  return `<select id="district" aria-label="${all}"><option value="">${all}</option>${districts.map((d) => `<option value="${d}">${districtName(d)}</option>`).join("")}</select><button id="refine" aria-expanded="false" aria-controls="sportFilters">${t("Filters", "篩選")}</button>`;
}
export function sportBar(sport, showMap) {
  return `<div class="sportBar">${sportButtons(sport)}${directoryControls()}<button id="mapToggle" aria-pressed="${showMap}" aria-controls="courtMap"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 5l6-3 6 3 6-3v17l-6 3-6-3-6 3zM9 2v17M15 5v17"/></svg>${mapLabel()}</button></div>`;
}
export const browse = {
  q: "",
  district: "",
  indoor: false,
  free: false,
  publicOnly: false,
  shared: false,
  sort: "",
};
export function browseControls(mapBox) {
  return `<div class="browseControls" id="sportFilters" hidden><select id="sportOrder" aria-label="${tr("Sort by")}">${["Recommended", "Lowest price", "Name A–Z"].map((v, i) => `<option value="${i ? v : ""}">${tr(v)}</option>`).join("")}</select><div class="controls"><div class="tools"><button id="quickAccess">${tr("No membership required")}</button><button id="filter" aria-expanded="false" aria-controls="pickleExtra">${label("More filters", "更多篩選", "更多筛选", "詳細条件", "Más filtros")}</button></div>
<details class="planOptions"><summary>${label("Travel, time & players", "交通、時間及人數", "交通、时间及人数", "移動・時間・人数", "Viaje, hora y jugadores")}</summary><div class="switch"><button id="pbStation">MTR</button><button id="pbTime">${label("Date & time", "日期時間", "日期时间", "日時", "Fecha y hora")}</button><button id="pbPlayers">${t("Players", "球員")}</button><a href="https://pickle.hk/en/availability/">${label("Pickleball slots", "匹克球空檔", "匹克球空档", "ピックルボール空き枠", "Horarios de pickleball")} ↗</a></div></details></div>
<div class="results"><button id="comparePickle">${t("Compare all", "全部比較")}</button><button id="weather" aria-expanded="false" aria-controls="conditions"><svg aria-hidden="true"><use href="/assets/icons.svg#CloudSun"/></svg> ${t("Weather", "天氣")}</button></div>
<div class="wide" id="pickleExtra" hidden><label><input type="checkbox" id="indoors"> ${tr("Indoor")}</label><label><input type="checkbox" id="freeOnly"> ${free()}</label><label><input type="checkbox" id="shared"> ${label("Both sports here", "兩項皆有", "两项都有", "両方できる施設", "Ambos en el mismo club")}</label></div><section class="wide" id="conditions" hidden></section></div><div class="matchSummary"><output id="sportCount" aria-live="polite"></output><button id="clearSports">${t("Clear filters", "清除篩選")}</button></div>
 ${mapBox}<div id="sportResults"></div><div class="sportLinks"><a href="#guide">${t("First game", "新手指南")}</a>${sportLinks()}</div>
 <p class="publicLinks"><a href="https://pickle.hk/en/courts/map">${label("Venue data and approximate map pins from Pickle HK", "場地及概約位置資料來自 Pickle HK", "场地及大致位置资料来自 Pickle HK", "施設・概略位置情報提供 Pickle HK", "Datos y ubicaciones aproximadas de Pickle HK")}</a> · ${label("Public pickleball courts", "公共匹克球場", "公共匹克球场", "公共ピックルボールコート", "Pistas públicas de pickleball")} · <a href="${arena}">SmartPLAY</a> · <a href="${outdoor}">${label("Free outdoor courts", "免費戶外場", "免费户外场", "無料屋外コート", "Pistas gratuitas al aire libre")}</a></p>`;
}
export const padelPrice = (c) => (c.price * 60) / (c.minutes || 60);
export function venueIndex(c, sport, extra = []) {
  const district = c.district || originalDistricts[c.id];
  const native = nativeDistricts[district];
  const region = [
    "Kowloon City",
    "Kwun Tong",
    "Sham Shui Po",
    "Wong Tai Sin",
    "Yau Tsim Mong",
  ].includes(district)
    ? "九龍 Kowloon"
    : ["Central and Western", "Eastern", "Southern", "Wan Chai"].includes(
          district,
        )
      ? "港島 香港島 Hong Kong Island"
      : "新界 New Territories";
  return searchIndex(c, [
    region,
    district,
    native && native + "區",
    tr(c.area),
    c.type,
    c.type && tr(c.type),
    c.pickle?.type,
    c.pickle && tr(c.pickle.type),
    sport !== "pickleball" &&
      (c.padel || sport === "padel") &&
      "padel 板式網球 板網 壁網球 " + sportNames().padel,
    sport !== "padel" &&
      c.pickle &&
      "pickleball 匹克球 " + sportNames().pickleball,
    ...extra,
  ]);
}
export function results(clubs, sport, filters = browse) {
  const price = (c) =>
    Math.min(
      c.padel && sport !== "pickleball" ? padelPrice(c) : Infinity,
      sport !== "padel" ? (c.pickle?.price != null ? c.pickle.price + (c.pickle.surcharge || 0) : Infinity) : Infinity,
    );
  const candidates = venues(clubs).filter(
    (c) =>
      matchesSport(c, sport) &&
      (!filters.district || c.district === filters.district) &&
      (!filters.publicOnly ||
        c.pickle?.public ||
        (sport === "both" &&
          c.padel &&
          c.access === "No membership required")) &&
      (!filters.free || c.pickle?.price === 0) &&
      (!filters.shared || (c.padel && c.pickle)) &&
      (!filters.indoor ||
        (sport !== "padel" && c.pickle?.type === indoor) ||
        (sport !== "pickleball" && c.type === indoor)),
  );
  const list = matchingRows(candidates, filters.q, (c) => venueIndex(c, sport));
  if (filters.sort === "Name A–Z")
    list.sort((a, b) => a.name.localeCompare(b.name));
  else if (filters.sort === "Lowest price")
    list.sort((a, b) => price(a) - price(b));
  else
    list.sort(
      (a, b) =>
        Number(!!(b.padel && b.pickle)) - Number(!!(a.padel && a.pickle)) ||
        Number(b.id === "mw") - Number(a.id === "mw"),
    );
  return list;
}
export const directionsFor = (c) =>
  "https://www.google.com/maps/dir/?api=1&destination=" +
  encodeURIComponent(c.address + ", Hong Kong");
// Venue-specific scenes distinguish nearby clubs. New venues fall back to their area.
const venueArt = {
  "pb-bay-pickle-tseung-kwan-o-將軍澳": "scene-pb-bay-pickle-tseung-kwan-o",
  "pb-courtyard-marriott-shatin-香港沙田萬怡酒店": "scene-pb-courtyard-marriott-shatin",
  "pb-fairview-park-country-club-錦綉花園鄉村俱樂部": "scene-pb-fairview-park-country-club",
  "pb-fu-heng-sports-centre-富亨體育館": "scene-pb-fu-heng-sports-centre",
  "pb-kai-tak-pickleball-court-啟德體育園北斗園": "scene-pb-kai-tak-pickleball-court",
  "pb-long-ping-sports-centre-朗屏體育館": "scene-pb-long-ping-sports-centre",
  "pb-pickle-go-hk": "scene-pb-pickle-go-hk",
  "pb-pickleball-lab-yuen-long-朗壹廣場": "scene-pb-pickleball-lab-yuen-long",
  "city": "scene-city",
  "pb-ascend-sport-quarry-bay-亘升運動鰂魚涌": "scene-pb-ascend-sport-quarry-bay",
  "pb-chinese-recreation-club-香港中華游樂會": "scene-pb-chinese-recreation-club",
  "pb-quarry-bay-sports-centre-鰂魚涌體育館": "scene-pb-quarry-bay-sports-centre",
  "pb-sca-causeway-bay-clubhouse-南華體育會銅鑼灣會所": "scene-pb-sca-causeway-bay-clubhouse",
  "pb-striver-sports-taikoo": "scene-pb-striver-sports-taikoo",
  "pb-bay-pickle-tsuen-wan-dpark-荃灣": "scene-pb-bay-pickle-tsuen-wan-dpark",
  "pb-cheung-fat-sports-centre-長發體育館": "scene-pb-cheung-fat-sports-centre",
  "pb-gold-coast-hotel-香港黃金海岸酒店": "scene-pb-gold-coast-hotel",
  "pb-pickle-city": "scene-pb-pickle-city",
  "pb-pickle-ready-tsuen-wan-荃灣": "scene-pb-pickle-ready-tsuen-wan",
  "pb-pickledise-hk": "scene-pb-pickledise-hk",
  "pb-pickleland": "scene-pb-pickleland",
  "pb-project-polis": "scene-pb-project-polis",
  "db": "scene-db",
  "pb-asia-aces-pickleball-academy-repulse-bay-淺水灣": "scene-pb-asia-aces-pickleball-academy-repulse-bay",
  "pb-clearwater-bay-country-club-清水灣鄉村俱樂部": "scene-pb-clearwater-bay-country-club",
  "pb-club-siena-discovery-bay-海澄湖畔會所": "scene-pb-club-siena-discovery-bay",
  "pb-gold-coast-yacht-country-club-黃金海岸鄉村俱樂部遊艇會": "scene-pb-gold-coast-yacht-country-club",
  "pb-hkfyg-lohas-park-香港青年協會康城青年空間": "scene-pb-hkfyg-lohas-park",
  "pb-mui-wo-sports-centre-梅窩體育館": "scene-pb-mui-wo-sports-centre",
  "pb-whitehead-driving-range-白石匹克球訓練場": "scene-pb-whitehead-driving-range",
  "pb-regal-airport-hotel-富豪機場酒店": "scene-pb-regal-airport-hotel",
  "pb-sai-kung-outdoor-recreation-centre-西貢戶外康樂中心": "scene-pb-sai-kung-outdoor-recreation-centre",
  "pb-stanley-sports-centre-赤柱體育館": "scene-pb-stanley-sports-centre",
  "pb-pickleball-lab-tuen-mun-屯門市廣場": "scene-pb-pickleball-lab-tuen-mun",
  "pb-tuen-mun-park-屯門公園號羽毛球場": "scene-pb-tuen-mun-park",
  "pb-asia-aces-pickleball-academy-cyberport": "scene-pb-asia-aces-pickleball-academy-cyberport",
  "pb-bay-pickle-wong-chuk-hang-黃竹坑": "scene-pb-bay-pickle-wong-chuk-hang",
  "pb-ma-mei-ha-playground": "scene-pb-ma-mei-ha-playground",
  "pb-mei-lam-sports-centre-美林體育館": "scene-pb-mei-lam-sports-centre",
  "pb-pickle-master-匹匠": "scene-pb-pickle-master",
  "pb-pickle-something": "scene-pb-pickle-something",
  "pb-pickleisland-fo-tan-火炭": "scene-pb-pickleisland-fo-tan",
  "pb-ta-kwu-ling-playground-打鼓嶺遊樂場": "scene-pb-ta-kwu-ling-playground",
  "pb-tennisloft": "scene-pb-tennisloft",
  "pb-tsui-lam-sports-centre-翠林體育館": "scene-pb-tsui-lam-sports-centre",
  "pb-yama-pickleball-山球館": "scene-pb-yama-pickleball",
  "pb-bowen-road-temp-playground-寶雲道臨時遊樂場": "scene-pb-bowen-road-temp-playground",
  "pb-pickle-and-club": "scene-pb-pickle-and-club",
  "pb-stackd-pickleball": "scene-pb-stackd-pickleball",
  "pb-kensington-pickleball": "scene-pb-kensington-pickleball",
  "pb-youth-outreach-協青社": "scene-pb-youth-outreach",
  "pb-lei-yue-mun-sports-centre-鯉魚門體育館": "scene-pb-lei-yue-mun-sports-centre",
  "pb-my-pickle": "scene-pb-my-pickle",
  "pb-my-pickle-world": "scene-pb-my-pickle-world",
  "pb-pick-it-up": "scene-pb-pick-it-up",
  "pb-pickleballx-press": "scene-pb-pickleballx-press",
  "pb-pickleballholic-hk": "scene-pb-pickleballholic-hk",
  "pb-play-yard": "scene-pb-play-yard",
  "pb-shek-lei-2-estate-葵涌石籬二邨": "scene-pb-shek-lei-2-estate",
  "pb-the-apex-pickleball-hk": "scene-pb-the-apex-pickleball-hk",

  "pb-5m7-arena": "arena",
  "pb-allday-pickle-co": "dawn",
  "pb-alltime-pickle": "clock",
  "pb-aquabeat-kwun-tong-觀塘海濱活動空間": "promenade",
  "pb-ascend-sport-kwun-tong-亘升運動觀塘": "ascent",
  "pb-buddy-ball": "pair",
  "pb-canton-road-playground-廣東道遊樂場號羽毛球場": "pier",
  "pb-cheung-sha-wan-sports-centre-長沙灣體育館": "centre",
  "pb-club-de-recreio-西洋波會": "fruit",
  "pb-dink-club": "dink",
  "pb-garden-street-sports-centre-花園街體育館": "market",
  "pb-hey-hey-pickleball-club": "cheer",
  "pb-lets-pick": "landing",
  "pb-lit-pickle": "lightning",
  "pb-matchbox-pickleball": "box",
  "pb-mei-foo-yot-neighbourhood-centre-深水埗區議會仁愛堂美孚鄰舍活動中心":
    "garden",
  "pb-pacific-club-太平洋會": "yacht",
  "pb-pick-and-match": "runway",
  "pb-pick-one": "one",
  "pb-pick-pop-匹旦": "pop",
  "pb-pickachill": "chill",
  "pb-pickle-addict": "spin",
  "pb-pickle-forest": "forest",
  "pb-pickle-lab": "lab",
  "pb-pickle-pear-studio": "pear",
  "pb-pickle-ready-九龍灣": "ready",
  "pb-pickle-vibes": "vibes",
  "pb-pickledise-hk-kowloon-bay": "islet",
  "pb-pickleflow": "whampoa",
  "pb-smashy-club-pickleball": "brick",
  "pb-striver-sports-kwun-tong": "run",
  "pb-table-meets-pickle": "table",
  "pb-the-pickle-grounds-kingston-金利豐國際中心": "metro",
  "pb-the-pickle-grounds-第一集團中心": "hangar",
  "pb-waterfall-sports-wellness-olympic-奧運": "west",
  pod: "pod",
};
const landmarks = {
  "Ma Wan": "bridge",
  "Tsing Yi": "bridge",
  "Sham Tseng": "bridge",
  "Discovery Bay": "bay",
  "Mui Wo": "bay",
  "Sai Kung": "bay",
  "Sai Kung Town": "bay",
  "Repulse Bay": "bay",
  Stanley: "bay",
  "Sai Sha": "park",
  "Kai Tak": "stadium",
  "Chek Lap Kok": "bay",
  "Quarry Bay": "towers",
  "Wong Tai Sin": "temple",
  "Kwai Chung": "port",
  "Yau Tong": "port",
  "Yau Ma Tei": "temple",
  "Tsim Sha Tsui": "harbour",
  "Wan Chai": "harbour",
  "Kennedy Town": "harbour",
  "Hung Hom": "harbour",
  "Tin Hau": "harbour",
  "Fortress Hill": "harbour",
  "Shek Mun": "park",
  "Ma On Shan": "peak",
  "Tai Wai": "peak",
  "Tai Po": "park",
  "Yuen Long": "park",
  Fanling: "peak",
  "Ta Kwu Ling": "peak",
  "Tuen Mun": "bay",
  "Pok Fu Lam": "peak",
  "Wong Chuk Hang": "peak",
  "San Po Kong": "peak",
  "Kowloon Bay": "stadium",
  "Sai Wan Ho": "harbour",
  "Pak Shek Kok": "bay",
  "Tsuen Wan": "bridge",
  Olympic: "harbour",
  "Fo Tan": "peak",
  "Mei Foo": "park",
  "Lai Chi Kok": "park",
  "Tiu Keng Leng": "bay",
  "Tsui Lam": "peak",
  "Po Lam": "park",
};
export const artwork = c => venueArt[c.id] || landmarks[c.area] || "towers";
export function venueCard(c, sport, heart, options = {}) {
  const names = sportNames(),
    p = sport === "padel" ? null : c.pickle;
  const rate = (n) =>
    n === 0
      ? free()
      : n
        ? `${t("From ", "由 ")}HK$${n} <small>${t("per court per hour", "每場每小時")}</small>`
        : t("Check rate", "查詢價格");
  const surface = (key) =>
    `<span class="surface"> · ${tr(key === "padel" ? c.type : p.type)}</span>`;
  const line = (key, price, access, url) =>
    `<div class="sportLine"><div class="sportFacts">${sport === "both" ? `<b>${sportIcon(key)}${names[key]}</b>${surface(key)}` : ""}<div class="courtRate">${options.prices?.[key] || price}</div><small class="entryRule">${access}${sport === "both" ? "" : surface(key)}</small></div>${key === "padel" && options.booking ? options.booking : `<a href="${url}">${key === "padel" ? t("More details", "更多資料") : p.action || label("Check & book ↗", "查詢及訂場 ↗", "查询和预订 ↗", "確認・予約 ↗", "Ver y reservar ↗")}</a>`}</div>`;
  const padel = sport === "padel" || (sport === "both" && c.padel);
  return `<section class="sportVenue" data-sport-view="${sport}" id="place-${c.id}"><div class="venueHeading"><div><div class="where"><span>${tr(c.area)}</span>${options.metro || ""}</div><h2><a href="${p && (!padel || !c.padel) ? "/"+languages[locale]+picklePath(c) : "#club/"+c.id}">${c.name}</a></h2></div><svg class="landmark" viewBox="0 0 222 64" aria-hidden="true"><use href="/assets/neighbourhoods.svg#${artwork(c)}"/></svg></div>${heart(c)}
 ${padel ? line("padel", options.price ?? (c.id === "gp" ? "≈ " : "") + rate(padelPrice(c)), tr(c.access), "#club/" + c.id) : ""}
 ${p ? line("pickleball", p.feeSource ? pickleRate(p) + ` <small>${t("per court per hour","每場每小時")}</small>` : rate(p.price), pickleAccess(p), p.url) : ""}
 ${options.summary ? `<div class="sessionInfo">${options.summary}</div>` : ""}<details><summary aria-label="${label("Details & directions", "詳情及路線", "详情及路线", "詳細・アクセス", "Detalles y ruta")} · ${c.name}">${label("Details", "詳情", "详情", "詳細", "Detalles")}</summary>
 ${padel ? `<p>${names.padel} · ${tr(c.type)} · ${tr(c.size)}</p>${options.details || ""}` : ""}
 ${p ? `<p>${names.pickleball} · ${tr(p.type)}${p.count ? " × " + p.count : ""} · ${p.note}${p.source ? ` · <a href="${p.source}">${label("Access information", "入場資料", "入场资料", "利用条件", "Acceso")} ↗</a>` : ""}</p>${feeDetails(p)}<button data-pbplan="${c.id}">${splitLabel()} · ${names.pickleball} →</button>` : ""}
 <a class="sportAddress" href="${directionsFor(c)}">${c.address} ↗</a></details></section>`;
}

export function sportGuides(clubs, guides) {
  const names = sportNames();
  const coaching = `<h1>${coachLabel()}</h1><p><a href="#coaching/padel">${sportIcon("padel")}${names.padel}</a> · <a href="#coaching/pickleball">${sportIcon("pickleball")}${names.pickleball}</a> · <a href="#equipment">${kitLabel()}</a></p>
 <h2 id="coach-pickleball">${sportIcon("pickleball")}${names.pickleball}</h2>
 <p>${label("New to the game? Start with a beginner clinic. If you can already rally, try a coached game for feedback on positioning or a drill session for repeated practice.", "第一次打可選入門班。能連續對打後，可選教練指導對賽改善站位，或參加專項練習。", "第一次打可选入门班。能连续对打后，可选教练指导对赛改善站位，或参加专项练习。", "初めてなら入門クラスへ。ラリーが続いたら実戦指導で位置取りを学ぶか、反復練習を選びましょう。", "Empieza con una clase de iniciación. Si ya peloteas, prueba un partido guiado para mejorar tu posición o una sesión de ejercicios.")}</p>
 <p><b>Danny Tse · 212HK</b><br>Wong Chuk Hang · <a href="https://212hk.com/beginner-pickleball-clinics-with-coach-danny/">${tr("Beginner")} ↗</a></p>
 <p><b>Armillo Bobby · 212HK</b><br>Wong Chuk Hang · <a href="${lessons}">${label("Private lessons and clinics", "私人及小組課", "私人和小组课", "個人・グループレッスン", "Clases particulares y en grupo")} ↗</a></p>
 <p><b>212HK · Wong Chuk Hang</b><br><a href="${lessons}">${label("Coached games and drills", "指導對賽及專項練習", "指导对赛及专项练习", "実戦指導と反復練習", "Partidos guiados y ejercicios")} ↗</a></p>
 <p><b>The One Academy</b><br>GO PARK Sai Sha · <a href="${academy}">${names.pickleball} + ${names.padel} ↗</a></p>
 ${guides.coaching
   .replace(
     "<h2>The One Padel Academy</h2>",
     `<h2>The One Padel Academy · Ma Wan Sports</h2><p><a href="https://mawansports.playbypoint.com/programs/adult---base-rating-1-0-2-0-">Adult Base · 1.0–2.0 ↗</a><br>${label("English · Tuesdays 09:00–10:30. Check the next session before travelling to Noah’s Ark.", "英語授課 · 星期二 09:00–10:30。出發到挪亞方舟前先確認下一課日期。", "英语授课 · 星期二 09:00–10:30。出发到挪亚方舟前先确认下一课日期。", "英語 · 火曜09:00–10:30。ノアの方舟へ出発前に次回日程を確認。", "En inglés · martes de 09:00 a 10:30. Confirma la próxima clase antes de ir a Noah’s Ark.")}</p>`,
   )
   .replace("<h1>", '<h2 id="coach-padel">')
   .replace("</h1>", "</h2>")}`;
  const joola = "https://www.joola-hk.com/general-5-2";
  const online = label("Online", "網店", "网店", "オンライン", "En línea");
  const shop = (name, url, where) =>
    `<p><a href="${url}">${name} ↗</a><br>${where}</p>`;
  const shops = `<h3>${label("More places to shop", "其他購買地點", "其他购买地点", "その他の取扱店", "Otras tiendas")}</h3>`;
  const equipment = `<h1>${kitLabel()}</h1>
 <h2>${sportIcon("pickleball")}${names.pickleball}</h2><div id="paddleGuide"></div>
 ${buyingGuide("pickleball", label)}${shops}
 ${shop("Stackd", joola, "Wan Chai · Shop 338, Hopewell Mall, 183 Queen’s Road East")}
 ${shop("EC Sports", joola, "Kowloon Bay · Shop 11A, G/F, Jade Field Garden, 5–19 Ngau Tau Kok Road")}
 ${shop("212HK · Smash Point", "https://smashpoint.212hk.com/", "Wong Chuk Hang · 22 Heung Yip Road · " + online)}
 <h2>${sportIcon("padel")}${names.padel}</h2>${guides.racketGuide.replaceAll("h2>", "h3>")}
 ${buyingGuide("padel", label)}${shops}
 ${shop("PADEL+", "https://padelplus.com.hk/", "Sai Kung · 4A Wang Kong Tsuen")}
 ${shop("Padel Lab Asia", "https://www.padellabasia.com/", online)}
 ${shop("Coco Padel", "https://www.cocopadel.com/hk-en", online)}`;
  const { rotation, racketGuide, ...pages } = guides;
  return { ...pages, coaching, equipment };
}

export const splitLabel = () =>
  label(
    "Split costs & invite",
    "分攤費用及邀請",
    "分摊费用及邀请",
    "割り勘・招待",
    "Repartir gastos e invitar",
  );

export const pickleAccess = (p) =>
  p.access === "Check with club"
    ? label(
        "Membership unconfirmed",
        "會籍要求待確認",
        "会籍要求待确认",
        "会員条件は要確認",
        "Requisito de socio por confirmar",
      )
    : tr(p.access);
