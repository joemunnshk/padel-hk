import { pickleRate } from "./pickle-prices.js";
import { normalizeSearch as norm } from "./court-search.js";
import { t, locale } from "./data.js";
import { label as l } from "./sports.js";
import { clock, minutes, quote, today } from "./planner.js";
import { stations } from "./rail-data.js";
import { stationCoords } from "./station-coords.js";
import { name } from "./transit.js";

const stops = Object.keys(stationCoords);
export function distance(a, b) {
  const lat = ((a[0] + b[0]) * Math.PI) / 360;
  return Math.hypot(
    (a[0] - b[0]) * 111.2,
    (a[1] - b[1]) * 111.2 * Math.cos(lat),
  );
}
const nearest = new Map();
export function nearestStop(c) {
  if (!c.coords) return "";
  if (!nearest.has(c.id)) {
    let best = Infinity,
      station;
    for (const code of stops) {
      const d = distance(c.coords, stationCoords[code]);
      if (d < best) {
        best = d;
        station = code;
      }
    }
    nearest.set(c.id, { station, km: best });
  }
  return nearest.get(c.id);
}
export function stopInfo(c) {
  const stop = nearestStop(c);
  if (!stop || stop.km > 2) return "";
  return `<span class="metro" title="${l("Straight-line distance", "直線距離", "直线距离", "直線距離", "Distancia en línea recta")}">MTR · ${name(stop.station)} ≈ ${Math.max(0.1, stop.km).toFixed(1)} km</span>`;
}

export function stationSearch(q = "") {
  if (!/^(?:mtr\s|港鐵|港铁|地铁|地鐵)/i.test(q) && !q.endsWith("站"))
    return "";
  const key = norm(
    q.replace(/^(?:mtr\s|港鐵|港铁|地铁|地鐵)/i, "").replace(/站$/, ""),
  );
  return (
    stops.find(
      (k) => stations[k].some((n) => norm(n) === key) || norm(k) === key,
    ) || ""
  );
}
export function byStation(list, key) {
  if (!key) return list;
  const km = (c) => distance(c.coords, stationCoords[key]);
  return list.slice().sort((a, b) => km(a) - km(b));
}
export const metroOptions = () =>
  stops
    .slice()
    .sort((a, b) => name(a).localeCompare(name(b)))
    .map((k) => `<option value="MTR ${name(k)}">MTR ${name(k)}</option>`)
    .join("");
export const metroList = () =>
  `<datalist id="mtrOptions">${metroOptions()}</datalist>`;
export const placeholder = () =>
  l(
    "Venue, area or MTR",
    "球場、地區或港鐵站",
    "球场、地区或港铁站",
    "施設・地域・MTR駅",
    "Club, zona o MTR",
  );
export const whenLabel = () =>
  l("When", "日期時間", "日期时间", "日時", "Cuándo");
export function validSlot(date, time, duration) {
  if (
    !/^\d{4}-\d\d-\d\d$/.test(date) ||
    date < today() ||
    date > "2027-12-31" ||
    !/^([01]\d|2[0-3]):(00|30)$/.test(time) ||
    ![60, 90, 120].includes(+duration)
  )
    return null;
  const stamp = Date.parse(date + "T" + time + ":00+08:00");
  if (
    !(stamp > Date.now()) ||
    new Date(stamp + 28800000).toISOString().slice(0, 10) !== date ||
    minutes(time) < 420 ||
    minutes(time) + Number(duration) > 1440
  )
    return null;
  return { date, time, duration: +duration };
}
export function slotLabel(slot) {
  if (!slot) return whenLabel();
  return (
    new Intl.DateTimeFormat(locale === "en" ? "en-GB" : locale, {
      month: "short",
      day: "numeric",
      timeZone: "Asia/Hong_Kong",
    }).format(new Date(slot.date)) +
    " · " +
    slot.time
  );
}
// Leave at least an hour to get there. Prefer daytime and early evening.
export function suggestedStart(now = Date.now()) {
  const local = new Date(now + 8 * 3600000);
  const hour = Math.max(
    9,
    Math.ceil((local.getTime() % 86400000) / 3600000) + 1,
  );
  if (hour > 20) local.setUTCDate(local.getUTCDate() + 1);
  return {
    date: local.toISOString().slice(0, 10),
    time: clock((hour > 20 ? 9 : hour) * 60),
  };
}
export function appointment(slot) {
  const { date, time } = slot || suggestedStart();
  return `<div id="timePanel" hidden>
 <label>${t("Date in Hong Kong", "香港日期")}<input type="date" id="playDate" min="${today()}" max="2027-12-31" value="${date}"></label>
 <label>${t("Start (HKT)", "開始時間")}<select id="playTime">${Array.from(
   { length: 33 },
   (_, i) => clock(420 + i * 30),
 )
   .map((v) => `<option ${time === v ? "selected" : ""}>${v}</option>`)
   .join("")}</select></label>
 <label>${t("Minutes", "分鐘")}<select id="playDuration">${[60, 90, 120].map((v) => `<option ${slot?.duration === v ? "selected" : ""}>${v}</option>`).join("")}</select></label>
 <button id="applySlot">${l("Compare prices", "比較價格", "比较价格", "料金を比較", "Comparar precios")}</button>
 <button id="clearSlot">${l("Any time", "不限時間", "不限时间", "指定なし", "Cualquier hora")}</button>
 <small id="slotError" role="alert" hidden>${l("Choose a future time ending by midnight.", "請選午夜前結束的未來時段。", "请选择午夜前结束的未来时段。", "今から深夜0時までの時間帯を選択。", "Elige un horario futuro que termine antes de medianoche.")}</small></div>`;
}
const courtQuote = (c, slot) =>
  quote(c, { ...slot, courts: 1, guests: 0, balls: 0, rackets: 0 });
export function sessionCost(c, game, slot) {
  const q = game !== "pickleball" && c.hours ? courtQuote(c, slot) : {};
  return Math.min(
    q.court ?? q.floor ?? Infinity,
    game !== "padel" && c.pickle?.price != null
      ? (c.pickle.price * slot.duration) / 60 + (c.pickle.surcharge || 0)
      : Infinity,
  );
}
export function guidePrice(c, game, slot) {
  if (!slot) return "";
  if (game === "pickleball") {
    if (c.pickle.feeSource) return pickleRate(c.pickle, slot.duration / 60);
    const amount = c.pickle.price;
    if (amount == null) return t("Check rate", "查詢價格");
    if (amount === 0) return l("Free", "免費", "免费", "無料", "Gratis");
    return t("From ", "由 ") + "HK$" + (amount * slot.duration) / 60;
  }
  const q = courtQuote(c, slot);
  if (q.floor != null) return t("From ", "由 ") + "HK$" + q.floor;
  return q.court != null ? "≈ HK$" + q.court : q.hint;
}
export function finderNote(slot, station) {
  return [
    station &&
      l(
        "By straight-line distance from ",
        "按直線距離排列，起點 ",
        "按直线距离排列，起点 ",
        "直線距離順 · ",
        "Distancia en línea recta desde ",
      ) + name(station),
    slot &&
      slotLabel(slot) +
        " HKT · " +
        slot.duration +
        " min · " +
        l(
          "One court. Confirm the slot and rate with the venue.",
          "單場估價，請向場地確認時段及收費。",
          "单场估价，请向场地确认时段及收费。",
          "1面の目安。空きと料金は施設でご確認ください。",
          "Una pista. Confirma precio y disponibilidad con el club.",
        ),
  ]
    .filter(Boolean)
    .join(" · ");
}
