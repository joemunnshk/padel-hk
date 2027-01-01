import { locale, simplify } from "./data.js";

// Reviewed 1 Jan 2027. HKD per standard court-hour. Use public rates where
// available. Exclude practice courts and special overnight or launch deals.
// [lower rate, upper rate, optional member range]. A single value is a floor.
const rates = {
  "gp": [260, 330],
  "db": [32, 75],
  "212": [450, 700, "350–550"],
  "pb-5m7-arena": [290, 390],
  "pb-allday-pickle-co": [340, 440],
  "pb-alltime-pickle": [150, 200],
  "pb-asia-aces-pickleball-academy-cyberport": [200, 250],
  "pb-asia-aces-pickleball-academy-repulse-bay-淺水灣": [200, 350],
  "pb-bay-pickle-tin-hau-天后": [600, 600, "250–550"],
  "pb-bay-pickle-tseung-kwan-o-將軍澳": [600, 600, "150–400"],
  "pb-bay-pickle-tsuen-wan-dpark-荃灣": [600, 600, "150–400"],
  "pb-bay-pickle-wong-chuk-hang-黃竹坑": [600, 600, "250–550"],
  "pb-buddy-ball": [300, 400],
  "pb-club-de-recreio-西洋波會": [20, 60],
  "pb-dink-club": [450, 600, "300–400"],
  "pb-hey-hey-pickleball-club": [330],
  "pb-gold-coast-hotel-香港黃金海岸酒店": [130, 130],
  "pb-kai-tak-pickleball-court-啟德體育園北斗園": [250, 300],
  "pb-lets-pick": [200, 300],
  "pb-lit-pickle": [300, 390],
  "pb-matchbox-pickleball": [199, 299],
  "pb-my-pickle": [160, 230],
  "pb-my-pickle-world": [260, 360],
  "pb-whitehead-driving-range-白石匹克球訓練場": [160, 300],
  "pb-pick-and-match": [600, 600, "290–390"],
  "pb-pick-it-up": [250, 300],
  "pb-pick-pop-匹旦": [250, 350],
  "pb-pickachill": [180, 220],
  "pb-pickle-and-club": [400, 450],
  "pb-pickle-addict": [260, 380],
  "pb-pickle-city": [250, 350],
  "pb-pickle-forest": [199, 299],
  "pb-pickle-go-hk": [220, 380],
  "pb-pickle-lab": [180, 280],
  "pb-pickle-master-匹匠": [380, 450],
  "pb-pickle-pear-studio": [360, 450],
  "pb-pickle-something": [199, 299],
  "pb-pickle-vibes": [380, 600],
  "pb-pickle-ready-九龍灣": [260, 260],
  "pb-pickle-ready-tsuen-wan-荃灣": [320, 320, "200–320"],
  "pb-pickleballx-press": [200, 350],
  "pb-pickleballholic-hk": [250, 320],
  "pb-pickledise-hk-kowloon-bay": [250, 390],
  "pb-pickledise-hk": [250, 390],
  "pb-pickleflow": [280, 360],
  "pb-pickleisland-fo-tan-火炭": [200, 300],
  "pb-pickleland": [150, 300],
  "pb-pick-one": [500, 500],
  "pb-play-yard": [250, 350],
  "pb-project-polis": [250, 250],
  "pb-smashy-club-pickleball": [320, 320],
  "pb-sca-causeway-bay-clubhouse-南華體育會銅鑼灣會所": [300, 350],
  "pb-stackd-pickleball": [360, 400],
  "pb-striver-sports-kwun-tong": [300, 350],
  "pb-striver-sports-taikoo": [400, 500],
  "pb-table-meets-pickle": [128],
  "pb-the-apex-pickleball-hk": [125, 360],
  "pb-kensington-pickleball": [400, 600],
  "pb-the-pickle-grounds-第一集團中心": [160, 240],
  "pb-the-pickle-grounds-kingston-金利豐國際中心": [240, 450],
  "pb-pickleball-lab-yuen-long-朗壹廣場": [580, 580, "280–380"],
  "pb-pickleball-lab-tuen-mun-屯門市廣場": [100, 300],
  "pb-waterfall-sports-wellness-olympic-奧運": [220, 270],
  "pb-yama-pickleball-山球館": [360, 560, "300–560"],
};

const say = (en, zh, ja, es) =>
  ({zh, "zh-CN":simplify(zh), ja, es})[locale] || en;
const sources = {
  gp:"https://pickle.hk/en/courts/go-park-sai-sha-%E8%A5%BF%E6%B2%99/",
  db:"https://www.dbrc.hk/pdf-forms-a1922fc041f36ff95934d62640064014.pdf",
  212:"https://212hk.com/",
  "pb-sca-causeway-bay-clubhouse-南華體育會銅鑼灣會所":"https://scaa.org.hk/en/adjustment-to-pickleball-court-rental-fees/",
};
export function priceVenue(c) {
  const p = c.pickle;
  if (!p) return c;
  const arena = p.url.includes("opening_up_arena");
  const rate = arena ? [51,59] : rates[c.id];
  if (!rate) return c;
  const [low,high,members] = rate;
  const urban = ["Eastern","Kowloon City","Kwun Tong","Sham Shui Po","Wong Tai Sin","Yau Tsim Mong","Wan Chai","Southern","Central and Western"].includes(c.district);
  p.price = low;
  p.high = high;
  p.members = members;
  p.feeSource = arena
    ? "https://www.lcsd.gov.hk/en/facilities/facilitieslist/landsports/ls_booking_charges_"+(urban?"urban":"nt")+".html"
    : sources[c.id] || "https://pickle.hk/en/courts/"+encodeURIComponent(c.id.slice(3))+"/";
  p.guide = arena || !sources[c.id] || c.id==="gp" || c.id==="db";
  p.surcharge = c.id==="pb-stackd-pickleball" ? 100 : 0;
  if (arena) p.basis = say("Air-conditioned badminton court tariff. Confirm the pickleball slot in SmartPLAY.","冷氣羽毛球場參考收費，請在 SmartPLAY 確認匹克球時段。","冷房付きバドミントンコートの参考料金。SmartPLAYで確認してください。","Tarifa de bádminton con aire acondicionado. Confirma el turno en SmartPLAY.");
  if (c.id==="db") p.basis = say("2025 member tariff. Weekdays HK$32, weekends and holidays HK$55, daily after 17:00 HK$75. Guest entry extra.","2025 年會員價。平日 HK$32，週末及假日 HK$55，每日 17:00 後 HK$75。訪客入場另計。","2025年会員料金。平日HK$32、土日祝HK$55、毎日17時以降HK$75。ゲスト入場料別。","Socios 2025. Laborables HK$32, fines de semana y festivos HK$55, después de las 17:00 HK$75. Entrada de invitados aparte.");
  if (c.id==="gp") p.basis = say("Weekdays 08:00–18:00 HK$260. Evenings, weekends and public holidays HK$330.","平日 08:00–18:00 HK$260，晚上、週末及公眾假期 HK$330。","平日8〜18時HK$260。夜間・土日祝HK$330。","Laborables 08:00–18:00 HK$260. Noches, fines de semana y festivos HK$330.");
  return c;
}
export function pickleRate(p, hours=1) {
  if (p.price == null) return say("Check rate","查詢價格","料金を確認","Consultar precio");
  if (!p.price) return say("Free","免費","無料","Gratis");
  const total = n => n*hours+(p.surcharge||0);
  return (p.guide?"≈ ":"") + (!p.high?say("From ","低至 ","最低 ","Desde "):"") +
    "HK$"+total(p.price)+(p.high>p.price?"–"+total(p.high):"");
}
export function hourly(p) {
  return pickleRate(p)+(p.price ? " "+say("per court per hour","每場每小時","コート1面・1時間","por pista y hora"):"");
}
export function feeDetails(p) {
  if (!p.feeSource) return "";
  const extra = p.surcharge ? say("Includes HK$100 per non-member booking for one hour.","一小時價格包括非會員每次預訂附加費 HK$100。","1時間料金に非会員の予約手数料HK$100を含みます。","Una hora incluye el recargo de HK$100 por reserva sin ser socio.") : "";
  const alternate = p.members ? say("Members","會員","会員","Socios")+" HK$"+p.members : "";
  return `<p>${[hourly(p),alternate,p.basis,extra].filter(Boolean).join(" · ")} · <a href="${p.feeSource}">${say("Price source","收費來源","料金の出典","Fuente del precio")} ↗</a></p>`;
}
