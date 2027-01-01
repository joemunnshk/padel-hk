import { spanish } from "./es.js";
import { japanese } from "./ja.js";
import { simplified } from "./simplified.js";
export let locale, zh;
export function setLocale(value) {
  locale = ["en", "zh", "zh-CN", "ja", "es"].includes(value) ? value : "en";
  zh = locale.startsWith("zh");
}
let stored;
try {
  stored = localStorage.padelLanguage;
} catch {}
setLocale(new URLSearchParams(location.search).get("lang") || ({"zh":"zh","zh-cn":"zh-CN",ja:"ja",es:"es"}[location.pathname?.split("/")[1]] || stored));
export const simplify = (s) =>
  s.replace(/[一-鿿]/gu, (c) => simplified[c] || c);
export const convert = (s) => (locale === "zh-CN" && s ? simplify(s) : s);
export const t = (en, cn) =>
  zh
    ? convert(cn)
    : locale === "ja" && Object.hasOwn(japanese, en)
      ? japanese[en]
      : locale === "es" && Object.hasOwn(spanish, en)
        ? spanish[en]
        : en;
const terms = {
  "All areas": "全部地區",
  "Hong Kong Island": "香港島",
  Kowloon: "九龍",
  "New Territories": "新界",
  Islands: "離島",
  "Sai Sha": "西沙",
  "Sai Kung": "西貢",
  "Kai Tak": "啟德",
  "Discovery Bay": "愉景灣",
  "Ma Wan": "馬灣",
  "Quarry Bay": "鰂魚涌",
  "Court type": "場地類別",
  Indoor: "室內",
  Outdoor: "戶外",
  Covered: "有蓋",
  "Outdoor + covered": "戶外及有蓋",
  Membership: "會籍",
  "No membership required": "毋須入會",
  "Member must book": "須由會員預訂",
  "Check with club": "請向球會查詢",
  "Court size": "球場大小",
  "Full-size confirmed": "標準場",
  "Solo practice": "單人練習",
  Recommended: "推薦排序",
  "Budget pick": "實惠之選",
  "Group pick": "團體之選",
  "Lowest price": "最低價優先",
  "Highest price": "最高價優先",
  "Name A–Z": "名稱 A–Z",
  "Sort by": "排序",
  "7 full-size + 1 solo": "7 個標準場及 1 個練習場",
  "6 full-size": "6 個標準場",
  "3 doubles courts": "3 個雙打場",
  "4 doubles courts": "4 個雙打場",
  "Doubles court": "雙打場",
  "Size unconfirmed": "尺寸待確認",
  "Estimated rate": "估計收費",
  "Opening offer · check your date": "開幕優惠，請確認日期",
  "Sports hours": "球場開放時間",
  Showers: "淋浴",
  Lockers: "儲物櫃",
  Parking: "泊車",
  "Air conditioning": "冷氣",
  Amenities: "設施",
  "Club rates & travel": "收費及交通",
  "Bus routes": "巴士路線",
  "Rates & photo": "收費及相片",
  "Access & photo": "入場及相片",
  Photo: "相片",
  Transport: "交通",
  "Opening offer & terms": "開幕優惠及條款",
  "Booking terms": "預訂條款",
  "DBRC fees & terms": "會所收費及條款",
  "Photo · UNIPADEL": "相片 · UNIPADEL",
};
// Public access comes first for new visitors. Within each tier use the selected rate.
export const publicFirst = (a, b) =>
  Number(b.access === "No membership required") -
  Number(a.access === "No membership required");
export const tr = (x) => t(x, terms[x] || x);
export function searchTerms(c) {
  const words = [
    c.area,
    c.region,
    c.type,
    c.address,
    c.aliases,
    terms[c.area],
    terms[c.region],
    terms[c.type],
    copy[c.id][0],
    spanish[c.area],
    spanish[c.region],
    spanish[c.type],
    japanese[c.area],
    japanese[c.region],
    japanese[c.type],
    info[c.id][6],
    info[c.id][7],
  ].join(" ");
  return words + " " + simplify(words);
}
export const amenities = ["Showers", "Lockers", "Parking", "Air conditioning"];
const info = {
  gp: [
    [22.42832, 114.26524],
    450,
    450,
    [1, 2],
    "Tai Po",
    "Tai Po",
    "University / Wu Kai Sha · bus transfer",
    "大學站或烏溪沙站轉巴士",
  ],
  tp: [
    [22.2852, 114.21481],
    null,
    null,
    [0, 2],
    "Shau Kei Wan",
    "Eastern District",
    "Tai Koo A1 · about 1 min on foot",
    "太古站 A1 出口步行約 1 分鐘",
  ],
  mw: [
    [22.34833, 114.06164],
    200,
    200,
    [0],
    "Tsing Yi",
    "Tsuen Wan",
    "Tsing Yi C · NR330 (about 12 min), then a short walk",
    "青衣站 C 出口轉 NR330 約12分鐘，再步行數分鐘",
  ],
  sk: [
    [22.38786, 114.27217],
    null,
    null,
    [0, 1, 2],
    "Sai Kung",
    "Sai Kung",
    "Hang Hau · minibus 101M",
    "坑口站轉 101M 小巴",
  ],
  pm: [
    [22.33132, 114.19814],
    780,
    780,
    [2, 3],
    "Kai Tak Runway Park",
    "Kowloon City",
    "Kai Tak · connected to AIRSIDE, lift to 6/F",
    "啟德站直達 AIRSIDE，乘升降機至六樓",
  ],
  db: [
    [22.29565, 114.01549],
    240,
    280,
    [],
    "Chek Lap Kok",
    "Islands District",
    "Sunny Bay · bus transfer or ferry from Central",
    "欣澳站轉巴士或中環乘渡輪",
  ],
};
const copy = {
  gp: [
    "西沙海盈路9號",
    "非繁忙時間每場每小時約 HK$300，繁忙時間約 HK$450。請在 Playbypoint 確認。",
    "在 Playbypoint 網站或應用程式註冊即可預訂，年費會員可優先訂場。雙打請選標準場，另有單人練習場。",
    "大學站 B 出口轉 287 或 582，或烏溪沙站 B 出口轉 581，在西沙 GO PARK 下車。",
    "部分球場有活動上蓋。設小組班及私人教練，休息室有會籍限制。",
  ],
  tp: [
    "鰂魚涌英皇道1067號",
    "會籍另計。",
    "在 PADEL+ 網站註冊並選太古坊。Club Pass 會員可提前五天預訂。訪客請先查詢。",
    "太古站 A1 出口，太古城中心及太古坊設停車場。",
    "三個有蓋場及三個露天場。設更衣室、咖啡店及用品店。",
  ],
  mw: [
    "馬灣珀欣路33號挪亞方舟",
    "開幕優惠平日 08:00–18:00 每場每小時 HK$100，平日 18:00–22:00、週末及公眾假期 HK$200。請按日期確認。",
    "毋須購買公園門票或付費入會。預訂時可能需要註冊 Playbypoint 帳戶。在 Playbypoint 選板式網球，入場時出示應用程式內的預訂確認。",
    "青衣站 C 出口乘 NR330 至沙灘廣場，步行至青馬大橋下的挪亞方舟運動場。亦可在中環二號碼頭乘渡輪到珀麗灣。",
    "橋下有遮蔭，但屬戶外。設觀眾席及淋浴。可在 Programs 尋找輪換拍檔的 Americano。",
    "最少提前48小時取消，否則須付全費。雨天請查閱應用程式及向場地查詢退款安排。",
  ],
  sk: [
    "西貢橫江村4A",
    "每節90分鐘，HK$480 起。",
    "在 Playbypoint 選西貢。Explorer 年費 HK$500，與 Club Pass 均可提前七天預訂。",
    "彩虹站轉1號、鑽石山站轉1A、坑口站轉101M小巴，或烏溪沙站轉99號巴士。免費泊車。",
    "四個露天場、咖啡店、冰浴及用品店。新手可參加 Padel Discovery。",
  ],
  pm: [
    "啟德協調道2號 AIRSIDE 6至7樓 L601–701",
    "平日17:00前每場每小時 HK$680，其餘時段及公眾假期 HK$780。",
    "於 AIRSIDE 頁面選 Book Now。須使用 Platinum 或 Black Elite 會員積分，增值前請確認。",
    "啟德站步行至 AIRSIDE，乘升降機至六樓。",
    "室內球場，練習高吊球前請確認樓底高度。",
    "取消或改期須提前至少48小時通知。退款由場地決定，逾期或缺席不設退款。",
  ],
  db: [
    "大嶼山愉景灣康樂會",
    "平日17:00前每場每小時 HK$200，之後 HK$240，週末及公眾假期 HK$280。",
    "會員最多提前兩天致電預約，須親身參與。訪客須由成年會員陪同，一般入場費每天 HK$70。",
    "由愉景灣碼頭步行至愉景廣場附近的康樂會。請確認目的地為 DBRC。",
    "最後一節21:00開始。如遇天雨，請提前半小時致電確認。",
    "預約須提前24小時取消，即日預訂須提前兩小時，逾時可收全費。",
  ],
};
export function enrich(c) {
  const [coords, peak, weekend, features, station, district, en, cn] =
    info[c.id];
  const [
    address,
    rate,
    book,
    travel,
    extra,
    policy = "付款前請確認取消期限、雨天安排及退款方式。",
  ] = copy[c.id];
  const gear =
    c.id === "mw"
      ? t(
          "HK$50 per racket per session · HK$55 for three balls (offer)",
          "優惠每節每支球拍 HK$50，三個球 HK$55",
        )
      : c.id === "sk"
        ? t(
            "HK$30 per racket and HK$20 deposit per ball reported in 2023. Reconfirm first.",
            "2023年報道每支球拍 HK$30，每球按金 HK$20，請先確認。",
          )
        : t("Ask the club about rental and deposits", "請向場地查詢租金及按金");
  return {
    ...c,
    chineseAddress: address,
    sources: [
      ...c.sources,
      ...({
        gp: [
          [
            t("Lockers", "儲物櫃"),
            "https://www.goparksaisha.hk/en/about-go-park/services-facilities/",
          ],
          [
            t("Parking", "泊車"),
            "https://www.goparksaisha.hk/en/visit-go-park/parking/",
          ],
        ],
        pm: [
          [
            t("Court facilities", "球場設施"),
            "https://media.tatlerasia.com/padel/hong-kong",
          ],
          [t("Parking", "泊車"), "https://www.airside.com.hk/visit/parking"],
        ],
        sk: [
          [
            t("Rental guide (2023)", "租借資料（2023）"),
            "https://www.timeout.com/hong-kong/sport-and-fitness/padel",
          ],
        ],
        mw: [
          [
            t("Transport guide", "交通指南"),
            "https://www.noahsark.com.hk/eng/pdf/padel_transportationguide.pdf",
          ],
        ],
      }[c.id] || []),
    ],
    ...Object.fromEntries(
      Object.entries({ address, rate, book, travel, extra, policy }).map(
        ([key, value]) => [key, t(c[key], value)],
      ),
    ),
    coords,
    peak,
    weekend,
    features,
    station,
    district,
    transit: t(en, cn),
    gear,
  };
}
