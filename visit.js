import { t } from "./data.js";
import { taxi, sail, cover, membership, today } from "./planner.js";
const link = (url, title) =>
  `<a href="${url}" target="_blank" rel="noopener">${title} ↗</a>`;
const field = (name, title, value = "", min = 0, step = 1) =>
  `<label>${title}<input type="number" name="${name}" min="${min}" step="${step}" value="${value}" required></label>`;
export function planFields(p) {
  const choice = (key, label, values) =>
    `<label>${label}<select name="${key}">${values.map((v) => `<option ${p[key] === v ? "selected" : ""}>${v}</option>`).join("")}</select></label>`;
  return `<form id="plan" class="fields">
 <label>${t("Date in Hong Kong", "香港日期")}<input name="date" type="date" value="${p.date}" min="${today()}" max="2027-12-31" required></label>
 <label>${t("Start (HKT)", "開始時間")}<input type="time" name="time" step="1800" value="${p.time}" min="07:00" max="23:00" required></label>
 ${choice("duration", t("Minutes", "分鐘"), [60, 90, 120])}${choice("players", t("Split between", "分攤人數"), [1, 2, 3, 4])}
 ${choice("rackets", t("Rackets to rent", "租用球拍"), [0, 1, 2, 3, 4])}${choice("balls", t("Ball packs", "球筒"), [0, 1, 2])}
 ${choice("guests", t("DBRC guests", "愉景灣訪客"), [0, 1, 2, 3])}
 <p>${t("Estimates split the session evenly. Annual fees excluded. Mixed rates assume half-hour billing. Confirm slots and promotions with the club.", "按人數平分估價，不含年費。跨時段按半小時計算，請確認場次及優惠。")} ${link("https://www.1823.gov.hk/common/ical/en.json", t("HK holidays through 2027", "香港公眾假期至2027年"))}</p>
 <button class="primary">${t("See session prices", "比較費用")}</button></form>`;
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
 <div class="fields" id="dues">${field("annual", t("Extra HK$/year", "額外年費"), c.id === "sk" ? 300 : "")}${field("saving", t("Saved HK$/visit", "每次節省"))}<output></output></div></details>
 <h3>${t("Coaching", "教練")}</h3>${coach(c)}
 <h3>${t("Court reviews", "球場評價")}</h3>${link("https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(c.name + " Hong Kong"), t("Read or write reviews on Google Maps", "在 Google 地圖查看或撰寫評價"))}
 <details><summary>${t("My private review", "我的私人評價")}</summary><div class="fields" id="review"><label>${t("My rating", "評分")}<select><option value="">—</option>${[5, 4, 3, 2, 1].map((n) => `<option value="${n}">${n} / 5</option>`).join("")}</select></label><label>${t("Notes on this device", "此裝置上的筆記")}<textarea maxlength="1500"></textarea></label><output></output></div></details>`;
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
  const el = $("review"),
    rating = el.querySelector("select"),
    text = el.querySelector("textarea"),
    key = "padel-review-" + c.id;
  try {
    [rating.value, text.value] = JSON.parse(
      localStorage.getItem(key) || '["",""]',
    );
  } catch {}
  el.oninput = () => {
    const out = el.querySelector("output");
    try {
      if (!rating.value && !text.value) localStorage.removeItem(key);
      else
        localStorage.setItem(key, JSON.stringify([rating.value, text.value]));
      out.value = t("Saved on this device", "已儲存於此裝置");
    } catch {
      out.value = t("Storage unavailable", "無法儲存");
    }
  };
}
