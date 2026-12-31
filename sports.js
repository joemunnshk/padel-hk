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
export const kitLabel = () =>
  label(
    "Paddles & rackets",
    "球拍指南",
    "球拍指南",
    "ラケットとパドル",
    "Palas y raquetas",
  );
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
const lessons =
  "https://212hk.com/pickleball-lessons-clinics-coaching-hong-kong/";
export function venues(clubs) {
  const shared = {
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
  return [...base, ...extra];
}
export function matchesSport(c, sport) {
  return sport === "both" || (sport === "padel" ? !!c.padel : !!c.pickle);
}
export function sportBar(sport, showMap) {
  return `<div class="sportBar"><div role="group" class="sports">${Object.entries(
    sportNames(),
  )
    .map(
      ([k, v]) =>
        `<button data-sport="${k}" aria-pressed="${k === sport}">${v}</button>`,
    )
    .join(
      "",
    )}</div><div class="sportLinks">${sportLinks()}</div><button id="mapToggle" aria-pressed="${showMap}" aria-controls="courtMap"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 5l6-3 6 3 6-3v17l-6 3-6-3-6 3zM9 2v17M15 5v17"/></svg>${mapLabel()}</button></div>`;
}
export const browse = { q: "", indoor: false, shared: false, sort: "" };
export function browseControls(mapBox) {
  return `<div class="browseControls"><select id="sportOrder" aria-label="${tr("Sort by")}">${["Recommended", "Lowest price", "Name A–Z"].map((v, i) => `<option value="${i ? v : ""}">${tr(v)}</option>`).join("")}</select><label><input type="checkbox" id="indoors"> ${tr("Indoor")}</label><label><input type="checkbox" id="shared"> ${label("Both sports here", "兩項皆有", "两项都有", "両方できる施設", "Ambos en el mismo club")}</label><output id="sportCount"></output><button id="clearSports">${t("Clear filters", "清除篩選")}</button></div>
 ${mapBox}<div id="sportResults"></div>
 <p class="publicLinks">${label("Public pickleball courts", "公共匹克球場", "公共匹克球场", "公共ピックルボールコート", "Pistas públicas de pickleball")} · <a href="https://www.lcsd.gov.hk/en/facilities/facilitieslist/landsports/sportscentres/opening_up_arena.html">SmartPLAY</a> · <a href="https://www.lcsd.gov.hk/en/facilities/facilitieslist/landsports/freeoutdoor/opening_up_badminton_courts.html">${label("Free outdoor courts", "免費戶外場", "免费户外场", "無料屋外コート", "Pistas gratuitas al aire libre")}</a></p>`;
}
export const padelPrice = (c) => (c.price * 60) / (c.minutes || 60);
export function results(clubs, sport, filters = browse) {
  const norm = (s = "") =>
    s
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .toLowerCase()
      .replace(/[\s.'’+-]/g, "");
  const price = (c) =>
    Math.min(
      c.padel && sport !== "pickleball" ? padelPrice(c) : Infinity,
      (sport !== "padel" && c.pickle?.price) || Infinity,
    );
  const list = venues(clubs).filter(
    (c) =>
      matchesSport(c, sport) &&
      (!filters.shared || (c.padel && c.pickle)) &&
      (!filters.indoor ||
        (sport !== "padel" && c.pickle?.type === indoor) ||
        (sport !== "pickleball" && c.type === indoor)) &&
      norm(
        [
          c.name,
          c.area,
          tr(c.area),
          c.aliases,
          c.address,
          c.region,
          sport !== "pickleball" && c.padel ? sportNames().padel : "",
          sport !== "padel" && c.pickle ? sportNames().pickleball : "",
          c.pickle?.type,
          c.pickle && tr(c.pickle.type),
        ]
          .filter(Boolean)
          .join(" "),
      ).includes(norm(filters.q)),
  );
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
export function venueCard(c, sport, heart) {
  const names = sportNames(),
    p = c.pickle;
  const rate = (n) =>
    n
      ? `${t("From ", "由 ")}HK$${n} <small>${t("per court per hour", "每場每小時")}</small><small>HK$${n / 4} ${t("each · 4 players", "每人 · 四人")}</small>`
      : t("Check rate", "查詢價格");
  const line = (name, price, access, note, url) =>
    `<div class="sportLine"><div><b>${name}</b> · ${price}<small>${access} · ${note}</small></div><a href="${url}">${name === names.padel ? t("More details", "更多資料") : label("Check & book ↗", "查詢及訂場 ↗", "查询和预订 ↗", "確認・予約 ↗", "Ver y reservar ↗")}</a></div>`;
  return `<section class="sportVenue" id="place-${c.id}"><small>${tr(c.area)}</small><h2>${c.name}</h2>${heart(c)}
 ${sport === "both" && c.padel ? line(names.padel, (c.id === "gp" ? "≈ " : "") + rate(padelPrice(c)), tr(c.access), tr(c.size), "#club/" + c.id) : ""}
 ${p ? line(names.pickleball, rate(p.price), tr(p.public ? "No membership required" : "Check with club"), [tr(p.type) + (p.count ? " × " + p.count : ""), p.note].join(" · "), p.url) : ""}
 <a class="sportAddress" href="${directionsFor(c)}">${c.address} ↗</a></section>`;
}

export function sportGuides(clubs, guides) {
  const names = sportNames();
  const coaching = `<h1>${coachLabel()}</h1><p><a href="#coaching/padel">${names.padel}</a> · <a href="#coaching/pickleball">${names.pickleball}</a> · <a href="#equipment">${kitLabel()}</a></p>
 <h2 id="coach-pickleball">${names.pickleball}</h2>
 <p><b>Danny Tse · 212HK</b><br>Wong Chuk Hang · <a href="https://212hk.com/beginner-pickleball-clinics-with-coach-danny/">${tr("Beginner")} ↗</a></p>
 <p><b>Armillo Bobby · 212HK</b><br>Wong Chuk Hang · <a href="${lessons}">${label("Private lessons and clinics", "私人及小組課", "私人和小组课", "個人・グループレッスン", "Clases particulares y en grupo")} ↗</a></p>
 <p><b>The One Academy</b><br>GO PARK Sai Sha · <a href="${academy}">${names.pickleball} + ${names.padel} ↗</a></p>
 ${guides.coaching.replace("<h1>", '<h2 id="coach-padel">').replace("</h1>", "</h2>")}`;
  const equipment = `<h1>${kitLabel()}</h1>
 <p>${label("Trying a new sport? Rent first. Ask how many are available and whether balls are included.", "初次打球可先租拍。預約時確認數量及是否包球。", "初次打球可先租拍。预约时确认数量及是否含球。", "初めてならまずレンタル。数とボールの有無を確認しましょう。", "Primero prueba una de alquiler. Pregunta cuántas hay y si incluyen pelotas.")}</p>
 <h2>${names.pickleball}</h2><p>${label("Start with a wide face and a grip you can hold loosely. Try soft shots at the kitchen line before testing a longer paddle for reach.", "先試闊拍面和能輕鬆握住的手柄。在非截擊區線練習輕擊，再試長拍。", "先试宽拍面和能轻松握住的手柄。在非截击区线练习轻击，再试长拍。", "まずは幅広で軽く握れるパドルを。キッチンラインで柔らかいショットを試してから、長めのモデルと比べましょう。", "Empieza con una cara ancha y un agarre cómodo. Prueba golpes suaves junto a la zona de no volea y compara con una pala más larga.")}</p>
 <p><a href="${dink}">Dink City ↗</a> · ${included()}</p>
 <p><a href="${court212}">212HK ↗</a> · ${label("Add paddle rental at checkout.", "結帳時加租球拍。", "结账时加租球拍。", "予約時にパドルを追加できます。", "Añade una pala de alquiler al pagar.")}</p>
 <h2>${names.padel}</h2>
 <p><a href="#tools/rackets">${t("Which racket should I try?", "怎樣選球拍？")} →</a></p>
 ${clubs
   .filter((c) => ["mw", "sk"].includes(c.id))
   .map((c) => `<p><a href="#club/${c.id}">${c.name}</a> · ${c.gear}</p>`)
   .join("")}
 <p><a href="#pros">${t("Pro players", "職業球手")}</a> · <a href="#coaching">${coachLabel()}</a></p>`;
  return { ...guides, coaching, equipment };
}
