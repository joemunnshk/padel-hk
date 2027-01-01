import {guideLinks,districtLinks,guidesTitle} from "./local-pages.js";
import { events } from "./events.js";
import { locale, simplify, t, tr } from "./data.js";
import { label, sportButtons, sportNames, sportIcon } from "./sports.js";
const l = (en, zh, ja, es) => label(en, zh, simplify(zh), ja, es);
export const homeName = () => l("Home", "首頁", "ホーム", "Inicio");
export const joinName = () =>
  l("Join a game", "加入球局", "ゲームに参加", "Únete a un partido");
const check = () =>
  l(
    "Check dates & places",
    "查日期及名額",
    "日程・空きを確認",
    "Consultar fechas y plazas",
  );
const beginner = () => l("Beginner", "初學", "初心者", "Principiante");
const programmes = () => [
  ...["beginner", "adv-beginner"].map((level, i) => ({
    sport: "pickleball",
    cover: "indoor",
    venue: "Stackd",
    area: "Wan Chai",
    name: i ? "DUPR 2.5–3.0" : beginner(),
    price: 300,
    level,
    info:
      "18–80 · " +
      l(
        "Members HK$200 · Non-members book 24h ahead",
        "會員 HK$200 · 非會員可提前一天訂",
        "会員 HK$200 · 非会員は24時間前から",
        "Socios HK$200 · Sin ser socio, reserva con 24 h de antelación",
      ),
    url:
      "https://stackd.playbypoint.com/programs/open-play-" +
      (i ? "adv-beginner" : "-beginner"),
  })),
  {
    sport: "pickleball",
    cover: "indoor",
    venue: "212HK",
    area: "Wong Chuk Hang",
    name: "Open Play",
    info: tr("No membership required"),
    url: "https://ecom.roller.app/212hk/openplay/en/home",
  },
];
const day = (ms) => new Date(ms + 28800000).toISOString().slice(0, 10);
const fmt = (d) =>
  new Intl.DateTimeFormat(locale === "en" ? "en-GB" : locale, {
    timeZone: "Asia/Hong_Kong",
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(new Date(d));
export function sessions(filter = {}, now = Date.now()) {
  const date = day(now),
    tomorrow = day(now + 86400000);
  const sat = (6 - new Date(date).getUTCDay()) % 7;
  const weekend = [
    day(now + 86400000 * (sat === 6 ? -1 : sat)),
    day(now + 86400000 * (sat === 6 ? 0 : sat + 1)),
  ];
  const dated = events
    .filter((e) => e.begins && Date.parse(e.begins) > now)
    .map((e) => ({
      ...e,
      sport: "padel",
      cover: "outdoor",
      area: e.venue === "Ma Wan Sports" ? "Ma Wan" : "Sai Sha",
      level: "social",
      price: 300,
      info:
        "NPRP 2.0–3.0 · 18+ · " +
        l("Rotating partners", "輪換拍檔", "ペア交代", "Parejas rotativas"),
    }));
  return [...dated, ...programmes()].filter((e) => {
    if (filter.sport && filter.sport !== "both" && filter.sport !== e.sport)
      return false;
    if (
      (filter.area && filter.area !== e.area) ||
      (filter.level && filter.level !== e.level) ||
      (filter.price && !(e.price <= Number(filter.price)))
    )
      return false;
    if (filter.cover && e.cover !== filter.cover) return false;
    if (filter.date) return e.start === filter.date;
    if (filter.when === "weekend") return weekend.includes(e.start);
    if (filter.when)
      return e.start === (filter.when === "today" ? date : tomorrow);
    return true;
  });
}
function gameCard(e) {
  const waiting = e.opens && Date.parse(e.opens) > Date.now();
  return `<article class="sessionCard"><div>${sportIcon(e.sport)}${sportNames()[e.sport]} · ${tr(e.area)}</div><h3>${e.venue} · ${e.name}</h3>
 ${e.start ? `<b>${fmt(e.start)} · 15:00–18:00</b>` : `<b>${l("Dates on club site", "日期請看球會網頁", "開催日はクラブで確認", "Fechas en la web del club")}</b>`}
 <p>${e.info}</p><div class="sessionPrice"><strong>${e.price ? "HK$" + e.price + " " + l("per player", "每人", "／人", "por persona") : l("Check price", "查詢價格", "料金を確認", "Consultar precio")}</strong>
 <a href="${e.url}">${waiting ? t("Opens ", "開始報名 ") + fmt(e.opens) : check()} ↗</a></div></article>`;
}
const upcoming = () =>
  l("Upcoming games", "即將舉行的球局", "近日開催", "Próximos partidos");
const grouped = (title, content, link = "", text = "") =>
  `<section class="landingGroup"><div><h2>${title}</h2>${link ? `<a href="${link}">${text} →</a>` : ""}</div><div class="landingCards">${content}</div></section>`;
const art = (id) =>
  `<svg class="localArt" viewBox="0 0 222 64" aria-hidden="true"><use href="/assets/neighbourhoods.svg#${id}"/></svg>`;
const tile = (url, title, desc, img = "") =>
  `<a href="${url}" class="landingTile">${img ? art(img) : ""}<strong>${title} →</strong><span>${desc}</span></a>`;
export function banner(title, controls = "", classes = "") {
  const labels = `<div class="sportLabels">${sportIcon("padel")}${sportNames().padel}　${sportIcon("pickleball")}${sportNames().pickleball}</div>`;
  return `<section class="hero finder landingHero ${classes}"><div class="wrap"><h1>${title}</h1>${controls || labels}</div></section>`;
}

// Keep the original nodes so sport changes still update the heading and filters.
export function articleBanner(article) {
  const title = article.querySelector("h1");
  const controls = article.querySelector(":scope > .sports");
  article.insertAdjacentHTML("beforebegin", banner("", "", "articleHero"));
  const hero = article.previousElementSibling;
  hero.querySelector("h1").replaceWith(title);
  if (controls) hero.querySelector(".sportLabels").replaceWith(controls);
}

export function courtAnswers() {
  const path = locale === "zh" ? "/zh/" : "/";
  const {padel, pickleball} = sportNames();
  return `<details class="host courtAnswers"><summary>${l("Booking courts in Hong Kong", "香港訂場須知", "香港でのコート予約", "Reservar pistas en Hong Kong")}</summary>
  <p>${guidesTitle()} · ${guideLinks()}</p><p>${districtLinks()}</p>
  <p><strong>${l("Do I need a membership?", "訂場需要會籍嗎？", "会員登録は必要？", "¿Hay que ser socio?")}</strong><br>
  ${l("You can book padel at Ma Wan Sports and GO PARK Sai Sha without a paid membership. For pickleball, select “No membership required” to see venues with confirmed public access. You may still need a free booking account.", "Ma Wan Sports及西沙 GO PARK 的板式網球場毋須付費會籍。匹克球可選「毋須會籍」查閱已確認對公眾開放的場地，預訂時可能仍要開設免費帳戶。", "Ma Wan SportsとGO PARK Sai Shaのパデルは有料会員でなくても予約できます。ピックルボールは会員不要の絞り込みを利用してください。無料アカウントが必要な場合があります。", "Puedes reservar pádel en Ma Wan Sports y GO PARK Sai Sha sin pagar una cuota. Para pickleball, filtra por pistas sin requisito de socio. Puede hacer falta una cuenta gratuita.")}</p>
  <a href="${path}courts/">${padel} ↗</a> · <a href="${path}pickleball/">${pickleball} ↗</a>
  <p><strong>${l("Can I play on my own?", "可以單人報名嗎？", "一人でも参加できる？", "¿Puedo apuntarme sin pareja?")}</strong><br>
  ${l("Yes. Look for open play or a rotating doubles session. Confirm a place with the organiser before travelling.", "可以。選擇開放場或輪換雙打活動，出發前向主辦方確認名額。", "交流会やペア交代制のダブルスに申し込めます。出発前に主催者に空きを確認してください。", "Sí. Busca partidas abiertas o dobles con rotación. Confirma tu plaza antes de ir.")} <a href="${path}join/">${joinName()} →</a></p></details>`;
}

export function home() {
  const list = sessions(),
    soon = list.filter((e) => e.start && e.start <= day(Date.now() + 86400000)),
    next = events
      .filter((e) => !e.begins && e.end >= day(Date.now()))
      .slice(0, 2);
  const first = t("First game", "新手指南");
  return `${banner(l("Play in <i>Hong Kong</i>", "香港球場指南", "香港でプレー", "Juega en <i>Hong Kong</i>"))}
 <div class="wrap landing"><div class="paths">
 ${tile("#courts", l("Find a court", "找球場", "コート検索", "Buscar pista"), l("Compare prices and book", "比較價格及訂場", "料金比較・予約", "Compara precios y reserva"))}
 ${tile("#join", joinName(), l("Come on your own", "一個人也可以參加", "一人で参加", "Ven sin pareja"))}
 ${tile("#guide", l("Learn to play", "學打球", "初めての方", "Aprende a jugar"), l("Start with the basics", "由基本技巧開始", "基本から学ぶ", "Empieza por lo básico"))}</div>
 ${grouped(soon.length ? l("Today & tomorrow", "今日及明日", "今日と明日", "Hoy y mañana") : upcoming(), (soon.length ? soon.slice(0, 2) : [list.find((e) => e.start), list.find((e) => e.sport === "pickleball")]).filter(Boolean).map(gameCard).join(""), "#join", joinName())}
 ${grouped(l("Featured courts", "精選球場", "おすすめコート", "Pistas destacadas"), tile("#club/mw", "Ma Wan Sports", tr("Ma Wan"), "bridge") + tile("#club/gp", "GO PARK Sai Sha", tr("Sai Sha"), "park"), "#courts", t("Courts", "球場"))}
 ${next.length ? grouped(t("Competitions", "賽事"), next.map((e) => tile(e.url || "https://www.padelfip.com/events/" + e.slug + "/", e.name, fmt(e.start) + " · " + sportNames()[e.game || "padel"])).join(""), "#events", l("Calendar", "賽程", "日程", "Calendario")) : ""}
 ${grouped(first, tile("#rules", l("Rules & scoring", "規則與計分", "ルールと得点", "Reglas y puntos"), sportNames().padel + " · " + sportNames().pickleball) + tile("#coaching", t("Coaching", "教練"), l("Find a first lesson", "尋找入門課", "体験レッスン", "Tu primera clase")))}
 ${courtAnswers()}</div>`;
}
const any = () => l("Any", "不限", "すべて", "Todos");
const select = (name, title, opts) =>
  `<label>${title}<select name="${name}"><option value="">${any()}</option>${opts.map(([v, k]) => `<option value="${v}">${k}</option>`).join("")}</select></label>`;
const filters = { sport: typeof location !== "undefined" && location.hash === "#join" && ["padel","pickleball"].includes(new URLSearchParams(location.search).get("sport")) ? new URLSearchParams(location.search).get("sport") : "both" };
export function join(root) {
  const dateLabel = l("Date", "日期", "日付", "Fecha");
  root.innerHTML = `<div class="joinPage">${banner(joinName(), sportButtons(filters.sport), "articleHero")}<div class="wrap landing"><p>${l("Sign up on your own. Times are in Hong Kong time. Confirm places with the organiser.", "可個人報名。時間為香港時間，名額以主辦方為準。", "一人で参加できます。香港時間で表示。空きは主催者にご確認ください。", "Apúntate sin pareja. Horarios de Hong Kong. Confirma plazas con el organizador.")}</p>
 <form class="joinFilters">
 ${select("when", l("When", "時段", "期間", "Cuándo"), [
   ["today", l("Today", "今日", "今日", "Hoy")],
   ["tomorrow", l("Tomorrow", "明日", "明日", "Mañana")],
   ["weekend", l("This weekend", "本週末", "今週末", "Este fin de semana")],
 ])}
 <label>${dateLabel}<input name="date" type="date" min="${day(Date.now())}"></label>
 ${select(
   "area",
   l("Area", "地區", "エリア", "Zona"),
   ["Ma Wan", "Sai Sha", "Wan Chai", "Wong Chuk Hang"].map((v) => [v, tr(v)]),
 )}
 ${select("level", l("Level", "級別", "レベル", "Nivel"), [
   ["beginner", beginner()],
   ["adv-beginner", "DUPR 2.5–3.0"],
   ["social", "NPRP 2.0–3.0"],
 ])}
 ${select("cover", l("Court", "球場", "コート", "Pista"), [
   ["indoor", tr("Indoor")],
   ["outdoor", tr("Outdoor")],
 ])}
 <label>${l("Max HK$ / person", "每人上限 HK$", "上限 HK$／人", "Máx. HK$ por persona")}<input name="price" type="number" min="0" placeholder="—"></label>
 <button type="reset">${t("Clear filters", "清除篩選")}</button></form>
 <div id="joinResults" aria-live="polite"></div>
 <details class="host"><summary>${l("List a session for free", "免費刊登球局", "無料で掲載", "Publica un partido gratis")}</summary>
 <p>${l("Email your sport, venue, date, time, level, price per player and booking link for review. Mention any last-minute places.", "請電郵運動、場地、日期、時間、級別、每人費用、報名連結及剩餘名額以供審核。", "種目、会場、日時、レベル、料金、予約リンク、直前の空きをメールでお知らせください。掲載前に確認します。", "Envía deporte, sede, fecha, hora, nivel, precio por persona, enlace y plazas de última hora para revisión.")}</p><a href="mailto:joe@playpadelhk.com?subject=Rally852%20session&body=Sport%3A%0AVenue%3A%0ADate%20and%20time%3A%0ALevel%3A%0APrice%20per%20player%3A%0APlaces%3A%0ABooking%20URL%3A">joe@playpadelhk.com ↗</a></details></div></div>`;
  const form = root.querySelector(".joinFilters"),
    out = root.querySelector("#joinResults");
  function draw() {
    for (const option of form.elements.level.options)
      option.hidden = Boolean(
        option.value &&
        filters.sport !== "both" &&
        (option.value === "social") !== (filters.sport === "padel"),
      );
    const list = sessions(filters),
      dated = list.filter((e) => e.start),
      programmes = list.filter((e) => !e.start);
    const rotating = l("Padel · Rotating partners", "板式網球 · 輪換拍檔", "パデル · ペア交代制", "Pádel · Parejas rotativas");
    const openPlay = l("Pickleball · Open play", "匹克球 · 公開球局", "ピックルボール · オープンプレー", "Pickleball · Juego abierto");
    out.innerHTML =
      (programmes.length ? grouped(openPlay, programmes.map(gameCard).join("")) : "") +
      (dated.length ? grouped(rotating, dated.slice(0, 3).map(gameCard).join("")) : "");
    if (!list.length)
      out.innerHTML = `<p>${l("No published sessions match. Clear filters to see club schedules.", "沒有符合的球局。清除篩選可查看球會時間表。", "該当なし。条件を解除して日程をご確認ください。", "No hay sesiones publicadas. Borra los filtros para ver horarios.")}</p>`;
    if (dated.length > 3) {
      out.insertAdjacentHTML(
        "beforeend",
        `<details><summary>${rotating} (+${dated.length - 3})</summary><div class="landingCards">${dated.slice(3).map(gameCard).join("")}</div></details>`,
      );
    }
  }
  for (const b of root.querySelectorAll("[data-sport]"))
    b.onclick = () => {
      filters.sport = b.dataset.sport;
      if (
        filters.sport !== "both" &&
        filters.level &&
        (filters.level === "social") !== (filters.sport === "padel")
      ) {
        filters.level = "";
        form.elements.level.value = "";
      }
      for (const btn of root.querySelectorAll("[data-sport]"))
        btn.setAttribute("aria-pressed", btn === b);
      draw();
    };
  for (const el of form.elements)
    if (el.name) el.value = filters[el.name] || "";
  form.onsubmit = (e) => e.preventDefault();
  form.oninput = ({ target }) => {
    if (target.name === "when") form.elements.date.value = "";
    if (target.name === "date") form.elements.when.value = "";
    Object.assign(filters, Object.fromEntries(new FormData(form)));
    draw();
  };
  form.onreset = (e) => {
    e.preventDefault();
    for (const k in filters) delete filters[k];
    filters.sport = "both";
    join(root);
  };
  draw();
}
