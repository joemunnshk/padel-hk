import { locale } from "./data.js";

// HKCPA tournament 12198. All cutoffs are Hong Kong local time.
export const hongKongOpen = {
  slug: "hong-kong-padel-open-i-2027",
  name: "Hong Kong Padel Open I 2027",
  venue: "Ma Wan Sports",
  start: "2027-01-12",
  end: "2027-01-17",
  closes: "2027-01-05T18:00:00+08:00",
  url: "https://www.hkcpadelassociation.com/tournament/12198",
};
const deadline = Date.parse(hongKongOpen.closes);
const end = Date.parse(hongKongOpen.end + "T19:00:00+08:00");
const { name: title, url } = hongKongOpen;
const labels = {
  en: {
    dates: "12–17 Jan",
    venue: "Ma Wan Sports",
    divisions: "Open · Juniors · Seniors 40+",
    entry: "Entry from HK$400",
    eligibility:
      "Players must be HKCPA members and either Hong Kong residents or Chinese citizens.",
    closes: "Enter by 5 Jan, 6 pm HKT",
    register: "Enter on HKCPA",
    details: "View tournament",
    closed: "Entries closed",
  },
  zh: {
    dates: "1月12至17日",
    venue: "馬灣運動場",
    divisions: "公開組 · 青少年組 · 40歲以上組",
    entry: "報名費 HK$400 起",
    eligibility: "參賽者須為HKCPA 會員，並為香港居民或中國公民。",
    closes: "香港時間1月5日下午6時截止報名",
    register: "前往 HKCPA 報名",
    details: "查看賽事",
    closed: "報名已截止",
  },
  "zh-CN": {
    dates: "1月12日至17日",
    venue: "马湾运动场",
    divisions: "公开组 · 青少年组 · 40岁以上组",
    entry: "报名费 HK$400 起",
    eligibility: "参赛者须为 HKCPA 会员，且为香港居民或中国公民。",
    closes: "香港时间1月5日18时截止报名",
    register: "前往 HKCPA 报名",
    details: "查看赛事",
    closed: "报名已截止",
  },
  ja: {
    dates: "1月12日〜17日",
    venue: "馬湾スポーツ",
    divisions: "オープン · ジュニア · シニア（40歳以上）",
    entry: "参加費 HK$400〜",
    eligibility:
      "参加にはHKCPA会員資格が必要です。香港在住者または中国国籍の方が対象です。",
    closes: "申込締切は香港時間1月5日18時",
    register: "HKCPAで申し込む",
    details: "大会情報を見る",
    closed: "受付終了",
  },
  es: {
    dates: "12–17 ene",
    venue: "Ma Wan Sports",
    divisions: "Absoluta · Juvenil · Veteranos 40+",
    entry: "Inscripción desde 400 HK$",
    eligibility:
      "Se requiere ser socio de HKCPA. Además, debes residir en Hong Kong o tener la nacionalidad china.",
    closes: "Inscríbete hasta el 5 ene a las 18:00 HKT",
    register: "Inscribirme en HKCPA",
    details: "Ver torneo",
    closed: "Inscripción cerrada",
  },
};

export function featuredTournament(compact, now = Date.now()) {
  if (now >= end) return "";
  const l = labels[locale];
  const open = now < deadline;
  if (compact)
    return `<a class="openStrip" href="#events"><strong>${title}</strong><span>${l.venue} · ${l.dates} →</span></a>`;
  return `<section class="openFeature">
    <strong>HKCPA · ${l.dates} · ${l.venue}</strong>
    <h2>${title}</h2>
    <div>${l.divisions}</div>
    <p>${open ? l.entry + " · " + l.closes : l.closed}</p>
    ${open ? `<p class="openEligibility">${l.eligibility}</p>` : ""}
    <a href="${url}">${open ? l.register : l.details} ↗</a>
  </section>`;
}

// Refresh only the promotion so an open calendar keeps its filters.
export function scheduleFeatureUpdates(onChange) {
  let timer;
  let next = 0;
  function refresh() {
    const now = Date.now();
    if (now < next) return;
    clearTimeout(timer);
    const banner = document.querySelector(".openStrip, .openFeature");
    if (banner && next)
      banner.outerHTML = featuredTournament(banner.matches(".openStrip"), now);
    if (next) onChange();
    if (now >= end) {
      document.removeEventListener("visibilitychange", refresh);
      return;
    }
    next = Math.min(now < deadline ? deadline : end, now + 2147483647);
    timer = setTimeout(refresh, next - now);
  }
  if (Date.now() < end) {
    document.addEventListener("visibilitychange", refresh);
    refresh();
  }
}
