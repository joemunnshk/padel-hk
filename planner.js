import { t } from "./data.js";
import { holidays, ferries } from "./schedules.js";
export const today = () =>
  new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10);
export const minutes = (s) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3));
export const clock = (m) =>
  m == null
    ? t("No suitable sailing", "無合適班次")
    : [Math.floor(m / 60), m % 60]
        .map((x) => String(x).padStart(2, "0"))
        .join(":");
export function day(date) {
  const dow = new Date(date + "T00:00:00Z").getUTCDay();
  return holidays.includes(date.replaceAll("-", "")) || dow === 0
    ? 2
    : dow === 6
      ? 1
      : 0;
}
export const cover = (c) =>
  ({
    mw: t(
      "Partial shelter under the bridge · wind can blow rain onto court",
      "橋底局部遮雨，橫風雨可令球場濕滑",
    ),
    tp: t(
      "3 roofed, 3 open · book a roofed court",
      "3 個有蓋、3 個露天，請選有蓋場",
    ),
    gp: t(
      "Some retractable covers · confirm your court",
      "部分球場有伸縮上蓋，請確認場號",
    ),
    pm: t("Indoors", "室內"),
  })[c.id] || t("Open air · no rain cover", "露天無遮雨");
export const membership = (c) =>
  ({
    mw: t(
      "No paid membership · booking account may be needed",
      "毋須付會費，可能須註冊訂場帳戶",
    ),
    gp: t(
      "Optional passes · Leisure HK$9,000/year, Premium HK$12,000/year, trial HK$1,000/month. Confirm availability.",
      "休閒年票 HK$9,000，尊尚年票 HK$12,000，單月體驗票 HK$1,000。請確認是否仍可申請。",
    ),
    sk: t(
      "Explorer HK$500/year · two-site Club Pass HK$800/year",
      "Explorer 年費 HK$500，兩場通用 Club Pass 年費 HK$800",
    ),
    tp: t(
      "Club Pass HK$800/year · check one-off access",
      "Club Pass 年費 HK$800，單次入場請查詢",
    ),
    db: t(
      "Member must play · usual guest fee HK$70/day each. Adult ordinary card HK$750/month. Eligibility and joining fees apply.",
      "會員須參與，通常每位訪客每日 HK$70，普通成人會員每月 HK$750，另有資格要求及入會費。",
    ),
    pm: t(
      "Platinum or Black Elite credits · confirm top-up cost",
      "須使用 Platinum 或 Black Elite 積分，請確認增值額",
    ),
  })[c.id];
export function quote(c, p) {
  const count = p.courts || 1;
  if (count > { gp: 7, tp: 6, mw: 3, sk: 4, db: 1, pm: 1 }[c.id])
    return {
      hint: t(
        "Multi-court capacity unconfirmed · check with club",
        "請向場地確認可同時租用的球場數目",
      ),
    };
  const start = minutes(p.time),
    end = start + p.duration;
  const [open, close] = c.hours.split("–").map(minutes);
  if (start < open || end > (close || 1440))
    return { hint: t("Outside opening hours", "超出開放時間") };
  if (c.minutes && p.duration !== c.minutes)
    return {
      hint: t("Choose 90 minutes · from HK$480", "請選 90 分鐘，HK$480 起"),
    };
  const cut = c.id === "mw" ? 1080 : 1020;
  const off = day(p.date) ? 0 : Math.max(0, Math.min(end, cut) - start);
  const peak = p.duration - off;
  const base = (c.price * 60) / (c.minutes || 60);
  const high = day(p.date) ? c.weekend : c.peak;
  if (!["db", "mw", "pm"].includes(c.id))
    return {
      hint:
        c.id === "gp"
          ? t("Guide only · HK$300–450/h", "參考價每小時 HK$300–450")
          : t("From ", "低至 ") + "HK$" + base + "/h",
      floor:
        (base * p.duration * count) / 60 + (c.id === "sk" ? 30 * p.rackets : 0),
    };
  const court = ((base * off + high * peak) * count) / 60;
  const hire = c.id === "mw" ? 50 * p.rackets + 55 * p.balls : 0;
  const guests = c.id === "db" ? p.guests * 70 : 0;
  const total = court + hire + guests;
  const breakdown = [
    count > 1 &&
      count + t(" courts · hire ", " 個球場 · 場租 ") + "HK$" + court,
    off && t("Off-peak ", "非繁忙 ") + off + " min × HK$" + base + "/h",
    peak &&
      (day(p.date)
        ? t("Weekend/holiday ", "週末／假期 ")
        : t("Peak ", "繁忙 ")) +
        peak +
        " min × HK$" +
        high +
        "/h",
    hire && t("Gear ", "器材 ") + "HK$" + hire,
    guests && t("Guests ", "訪客 ") + "HK$" + guests,
    c.id !== "mw" && (p.rackets || p.balls)
      ? t("Gear extra · fee unknown", "器材另計，費用待查")
      : null,
    c.id === "mw" && t("Opening offer", "開幕優惠"),
  ]
    .filter(Boolean)
    .join(" · ");
  return { total, court, breakdown };
}
export function estimate(c, p) {
  const q = quote(c, p);
  if (q.hint) {
    const gear = c.id === "sk" ? 30 * p.rackets : 0;
    const price = q.floor
      ? `${c.id === "gp" ? t("Guide from", "參考起價") : t("From", "低至")} HK$${q.floor} · HK$${+(q.floor / p.players).toFixed(2)} ${t("each", "每人")}`
      : q.hint;
    return `<b>${price}</b><small>${q.floor ? [q.hint, gear ? t("Includes 2023 racket estimate", "含2023年球拍估價") : "", (p.rackets && !gear) || p.balls ? t("Other gear excluded · check rates", "其他器材另計，請確認時段收費") : t("Confirm time band and extras", "請確認時段及附加費")].filter(Boolean).join(" · ") : ""}</small>`;
  }
  return `<b>≈ HK$${q.total}</b> · HK$${+(q.total / p.players).toFixed(2)} ${t("each", "每位")}<small>${q.breakdown}</small>`;
}
export function crossings(c, p) {
  const mw = c.id === "mw",
    d = day(p.date);
  const [out, back] = ferries[c.id][mw ? Math.min(d, 1) : d];
  const start = minutes(p.time),
    walk = mw ? 25 : 10,
    ride = mw ? 22 : 25;
  const last = out
    .filter((m) => m >= 300 && m + ride + walk + 15 <= start)
    .at(-1);
  const next = back.find((m) => m >= start + p.duration + walk + 10);
  return { out, back, start, ride, walk, last, next, mw };
}
export function sail(c, p) {
  const { out, back, ride, walk, last, next, mw } = crossings(c, p);
  return `<h3>${t("Central Pier ", "中環碼頭 ")}${mw ? 2 : 3} · ${p.date}</h3>
 <p>${mw ? t("Park Island · HK$36 unregistered adult · about 22 min on board. Allow 25 min to walk.", "珀麗灣非登記成人票價 HK$36，航程約22分鐘，預留25分鐘步行。") : t("Discovery Bay · HK$55.80 cash fare · about 25 min on board. Allow 10 min to walk.", "愉景灣現金票價 HK$55.80，航程約25分鐘，預留10分鐘步行。")}</p>
 <p>${t("For ", "開場 ")}${p.time} (${p.duration} min) · ${t("Leave Central", "中環出發")} <b>${clock(last)}</b> · ${t("Return", "回程")} <b>${clock(next)}</b> · ${t("Last return today", "今日尾班回程")} ${clock(back.at(-1))}</p>
 <details><summary>${t("All sailings and assumptions", "全部班次及預算時間")}</summary><p>${t("Allow 15 min before play and 10 min afterwards. Same-day departures only. Check service notices before leaving.", "開場前預留15分鐘，完場後10分鐘。只列當天班次，出發前請查閱通告。")}</p>
 ${[out, back].map((row, i) => `<b>${i ? t("To Central", "往中環") : t("From Central", "中環開出")}</b><p>${row.map(clock).join(" · ")}</p>`).join("")}</details>
 ${mw ? `<p><a href="https://www.pitcl.com.hk/en/" target="_blank" rel="noopener">NR338S</a> ${t("temporarily replaces weekday ferries at 17:30 and 20:00 from Central and 17:00 and 19:30 from Ma Wan, except holidays. Those sailings are omitted.", "暫代平日中環17:30、20:00及馬灣17:00、19:30的渡輪，假日除外，以上已扣除。")}</p>` : ""}
 <a href="https://www.td.gov.hk/en/transport_in_hong_kong/public_transport/ferries/service_details/#${mw ? "o16" : "o11"}" target="_blank" rel="noopener">${t("Transport Department timetable", "運輸署時間表")}</a>`;
}
export function taxi(km, wait, tolls) {
  const ticks = Math.max(0, Math.ceil((km * 1000 - 2000) / 200)) + wait;
  return (
    29 +
    Math.min(ticks, 35) * 2.1 +
    Math.max(0, ticks - 35) * 1.4 +
    tolls
  ).toFixed(1);
}
