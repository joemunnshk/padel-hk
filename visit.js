import { say } from "./visitor.js";
import { t } from "./data.js";
import { taxi, sail, cover, membership, today } from "./planner.js";
const link = (url, title) =>
  `<a href="${url}" target="_blank" rel="noopener">${title} ↗</a>`;
const field = (name, title, value = "", min = 0, step = 1) =>
  `<label>${title}<input type="number" name="${name}" min="${min}" step="${step}" value="${value}" required></label>`;
export function planFields(p, group = "") {
  const range = (max, min = 0) =>
    Array.from({ length: max - min + 1 }, (_, i) => i + min);
  const choice = (key, label, values) =>
    `<label>${label}<select name="${key}">${values.map((v) => `<option ${p[key] === v ? "selected" : ""}>${v}</option>`).join("")}</select></label>`;
  return `<form id="plan" class="fields">
 <b class="wide">${t("Game details", "場次資料")}</b>
 <div class="wide quick"><button type="button" id="now">${say("Next half hour", "下個半小時", "次の30分刻み")}</button><button type="button" id="weekend">${t("Next Saturday", "下個星期六")}</button></div>
 <p class="wide" role="alert" id="planError" hidden></p>
 <label>${t("Date in Hong Kong", "香港日期")}<input name="date" type="date" value="${p.date}" min="${today()}" max="2027-12-31" required></label>
 <label>${t("Start (HKT)", "開始時間")}<input type="time" name="time" step="1800" value="${p.time}" min="07:00" max="23:00" required></label>
 ${choice("duration", t("Minutes", "分鐘"), [60, 90, 120])}${choice("players", t("Players", "人數"), range(32, 1))}
 ${group}
 <details class="wide"><summary>${say("Courts, equipment & guest fees", "場數、器材及訪客費", "面数・用具・ゲスト料金")}</summary><div class="fields">${choice("courts", t("Courts", "球場數"), range(7, 1))}${choice("rackets", t("Rackets to rent", "租用球拍"), range(32))}${choice("balls", t("Ball packs", "球筒"), range(12))}
 ${choice("guests", t("DBRC guests", "愉景灣訪客"), range(31))}
 </div></details><details class="wide"><summary>${t("How estimates work", "估算方法")}</summary><p>${t("Estimates split the session evenly. Annual fees excluded. Mixed rates assume half-hour billing. Confirm slots and promotions with the club.", "按人數平分估價，不含年費。跨時段按半小時計算，請確認場次及優惠。")} ${link("https://www.1823.gov.hk/common/ical/en.json", t("HK holidays through 2027", "香港公眾假期至2027年"))}</p></details>
 <button class="primary">${t("Find courts & save plan", "比較並儲存計劃")}</button></form>`;
}
const coaches = {
  gp: ["The One Padel Academy", "https://www.goparksaisha.hk/en/sport/padel/"],
  mw: ["The One Padel Academy", "https://mawansports.playbypoint.com/programs"],
  sk: ["PADEL+", "https://padelplus.playbypoint.com/programs?facility_id=481"],
  tp: [
    "PADEL+",
    "https://book.padelplus.com.hk/programs?facility_id=padelplustaikoo",
  ],
};
export function coach(c) {
  const entry = coaches[c.id];
  return entry
    ? link(entry[1], entry[0] + " · " + t("Lessons & programmes", "課程及活動"))
    : t("Ask reception about lessons", "請向接待處查詢課程");
}
export function visit(c, p, url, local = false) {
  const db = c.id === "db";
  return `<h3>${t("Rain cover", "遮雨設施")}</h3><p>${cover(c)}</p>
 <div class="routes">${link(url + "&travelmode=transit", t("Transit", "公共交通"))} ${link((db ? "https://www.google.com/maps/dir/?api=1&destination=Auberge+Discovery+Bay+Hong+Kong" : url) + "&travelmode=driving", t("Taxi route", "的士路線"))}</div>
 ${db && !local ? `<p>${t("Taxi drop-off by the Auberge at North Plaza. Transfer to DB Plaza for the club.", "的士於北廣場酒店附近下車，再轉車至愉景廣場。")}</p>` : ""}
 ${!local && (db || c.id === "mw") ? `<section class="sail">${sail(c, p)}<button id="changeTrip">${t("Change date & time", "更改日期時間")}</button></section>` : ""}
 <details><summary>${t("Estimate an urban taxi fare", "估算市區的士車費")}</summary><p>${t("Use road distance from Google Maps. Add tolls and waiting time. Luggage extra.", "輸入 Google 地圖行車距離，另加隧道費及等候時間。行李另計。")}</p>
 <div class="fields" id="taxi">${field("km", t("Road km", "公里"), "", 0.1, 0.1)}${field("wait", t("Wait (min)", "等候分鐘"), 0)}${field("tolls", t("Tolls HK$", "隧道費"), 0, 0, 0.1)}<output></output></div>${link("https://www.td.gov.hk/en/transport_in_hong_kong/public_transport/taxi/taxi_fare_of_hong_kong/", t("Meter rates", "咪錶收費"))}</details>
 <h3>${t("Membership cost", "會費")}</h3><p>${membership(c)}</p>
 <details><summary>${t("When does a pass pay off?", "何時回本？")}</summary>
 <p>${t("Compare two options you can book. Enter the extra annual fee and your actual saving per visit. Priority alone gives no cash saving.", "比較兩個可用方案。輸入額外年費及每次實際節省的費用，優先訂場本身沒有折扣。")}</p>
 <div class="fields" id="dues">${field("annual", t("Extra HK$/year", "額外年費"), c.id === "sk" ? 500 : c.id === "tp" ? 800 : "")}${field("saving", t("Saved HK$/visit incl. travel", "每次節省連車費"), "", 0, 0.01)}<output></output></div></details>
 <details><summary>${t("Coaching", "教練")}</summary>${coach(c)}</details>
`;
}
export function bindVisit(c) {
  const $ = (id) => document.getElementById(id);
  for (const [id, calc] of [
    ["taxi", (...args) => "≈ HK$" + taxi(...args)],
    [
      "dues",
      (a, s) =>
        s
          ? Math.ceil(a / s) + t(" visits per year", " 次／年")
          : t("No cash saving", "沒有節省"),
    ],
  ]) {
    const el = $(id);
    el.oninput = () => {
      const fields = [...el.querySelectorAll("input")];
      el.querySelector("output").value = fields.every((f) => f.validity.valid)
        ? calc(...fields.map((f) => f.valueAsNumber))
        : "";
    };
  }
}
