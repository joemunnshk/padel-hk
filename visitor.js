import { locale, t, tr, amenities } from "./data.js";
import { cover } from "./planner.js";
export const say = (en, cn, ja) => (locale === "ja" ? ja : t(en, cn));
export const startLink = () =>
  say(
    "New to padel? Start here",
    "第一次打板式網球？由此開始",
    "パデルが初めての方へ",
  );
export function beginner() {
  const a = say;
  return `<section class="starter"><h2>${a("How are you starting?", "你想怎樣開始？", "どこから始めますか？")}</h2>
 <p>${a("Padel is usually played in pairs on a small court with glass walls. You can let the ball bounce off the glass after it lands.", "板式網球通常在玻璃牆圍繞的小球場打雙打。球落地後碰玻璃仍可回擊。", "パデルはガラスで囲まれた小さなコートで主にダブルスで遊びます。バウンド後にガラスに当たった球も返せます。")}</p>
 <a href="#coaching">${a("Coming alone or as a pair? Find a beginner class", "一人或兩人？尋找入門課", "1人・2人で参加できる入門教室を探す")}</a>
 <a href="#courts" data-public>${a("Four players or visiting Hong Kong? See courts without membership", "四人或旅客？查看毋須入會的球場", "4人組・旅行者向けの入会不要のコート")}</a>
 <a href="#courts" data-rental>${a("Need a racket? Compare rental costs", "沒有球拍？比較租拍費用", "ラケットのレンタル料金を比較")}</a>
 <p>${a("Wear sports clothes and court shoes. Bring water. Ask whether balls and rackets are included and where to meet your coach. A social game called Americano rotates partners, so you can often sign up alone.", "穿運動服及球場鞋，帶備飲用水。查詢是否包球和球拍及集合地點。Americano 是輪換拍檔的友誼賽，通常可單人報名。", "運動着とコート用シューズで、水を持参。用具の有無と集合場所を確認しましょう。ペアを交代する交流戦Americanoは1人でも参加できることがあります。")}</p></section>`;
}
export function access(c) {
  return (
    {
      db: say(
        "Guests need an adult member on court",
        "訪客須與成年會員同場",
        "成人会員の同伴・参加が必要",
      ),
      pm: say(
        "Eligible member credits required",
        "須使用指定會員積分",
        "対象会員のクレジットが必要",
      ),
      tp: say(
        "Single-visit access unconfirmed",
        "單次入場待確認",
        "都度利用は要確認",
      ),
      sk: say("Member must book", "會員才可預訂", "会員による予約が必要"),
    }[c.id] || tr(c.access)
  );
}
export const taxiTitle = () =>
  say("Show taxi driver", "給的士司機看", "タクシー用の行き先");
export function arrivalInfo(c) {
  const a = say;
  const detail = {
    gp: a(
      "Ask about wheelchair loans at Customer Care, Block E, G/F.",
      "輪椅借用請到 E 座地下顧客服務中心查詢。",
      "車いすの貸出はE棟地上階の案内所へ。",
    ),
    pm: a(
      "Take the AIRSIDE lift to 6/F from the mall.",
      "商場內乘升降機到六樓。",
      "AIRSIDE内のエレベーターで6階へ。",
    ),
    db: a(
      "Taxi drop-off at North Plaza. Continue to DB Plaza for DBRC.",
      "的士在北廣場下車，再前往愉景廣場的康樂會。",
      "北広場でタクシーを降り、DBプラザのDBRCへ。",
    ),
    mw: a(
      "Spectator seating under the bridge. Allow 25 minutes to walk from the ferry.",
      "橋下設觀眾席。由碼頭步行請預留25分鐘。",
      "橋の下に観覧席あり。フェリー埠頭から徒歩約25分。",
    ),
    tp: a(
      "About a minute from Tai Koo A1. Café and changing rooms on site.",
      "太古站 A1 步行約一分鐘，設咖啡店及更衣室。",
      "太古駅A1から徒歩約1分。カフェと更衣室あり。",
    ),
    sk: a(
      "Free parking on site and a café.",
      "場內免費泊車，設咖啡店。",
      "無料駐車場とカフェあり。",
    ),
  }[c.id];
  return `<details><summary>${a("Access & facilities", "無障礙及設施", "アクセスと設備")}</summary><p>${detail}</p><p>${[cover(c), ...c.features.map((i) => tr(amenities[i]))].join(" · ")}</p><p>${a("Check the step-free route and accessible toilets with the venue before travelling.", "出發前請向場地確認無梯級路線和無障礙洗手間。", "段差のない経路と多目的トイレは事前に施設へご確認ください。")}</p></details>
 <details><summary>${a("First visit checklist", "首次到訪清單", "初回の持ち物・確認事項")}</summary><ul>
 <li>${a("Save your booking confirmation and check which entrance to use.", "儲存預訂確認，查清楚入口位置。", "予約確認画面を保存し、入口を確認しましょう。")}</li>
 <li>${a("Check who is bringing balls and reserve any rental rackets.", "確認誰帶球，並預留所需的租借球拍。", "ボールを持参する人を決め、必要なラケットを予約しましょう。")}</li>
 <li>${a("Pack court shoes and water.", "帶備球場鞋和飲用水。", "コート用シューズと水を持参しましょう。")}</li></ul></details>`;
}
export function travelCard(c, english, game, directions, arrival) {
  const a = say;
  const dest =
    c.id === "db"
      ? ["Auberge Discovery Bay, North Plaza", "愉景灣北廣場香港愉景灣酒店"]
      : [english, c.chineseAddress];
  return `<details id="driver"><summary>${taxiTitle()}</summary><div lang="zh-Hant">麻煩去<br><strong>${dest[1]}</strong></div>${dest[0]}${c.id === "db" ? "<p>" + a("Transfer to DB Plaza for the club.", "請轉車到愉景廣場。", "DBプラザへ乗り換え。") + "</p>" : ""}</details>
 <button type="button" class="printButton">${a("Print / Save PDF", "列印／儲存 PDF", "印刷・PDF保存")}</button>
 <section class="paper"><img src="assets/${c.id}.webp" alt=""><h1>${c.name}</h1>${game}<p>${english}<br><span lang="zh-Hant">${c.chineseAddress}</span></p>
 <p>${access(c)} · ${c.hours} · ${c.phone ? "+852 " + c.phone : ""}</p><p>${arrival}</p><p>${c.travel}</p><p>${taxiTitle()} · ${dest[1]}</p><p>${c.gear}</p><p>${c.book}</p><a href="${directions}">${t("Directions", "路線")}</a></section>`;
}
export function searchKind(value) {
  const key = value.toLowerCase().replace(/[\s.-]/g, "");
  for (const [kind, words] of Object.entries({
    beginner: [
      "principiante",
      "principiantes",
      "clases",
      "entrenador",
      "beginner",
      "beginners",
      "lessons",
      "lesson",
      "coaching",
      "coach",
      "初學",
      "初学",
      "新手",
      "教練",
      "教练",
      "初心者",
      "レッスン",
    ],
    rental: [
      "pala",
      "palas",
      "alquilerdepalas",
      "racket",
      "rackets",
      "racquet",
      "racquets",
      "rental",
      "rackethire",
      "racketrental",
      "租拍",
      "球拍",
      "ラケット",
    ],
    rain: [
      "lluvia",
      "cubierta",
      "rain",
      "rainy",
      "raincover",
      "雨",
      "遮雨",
      "雨天",
    ],
    price: [
      "barato",
      "barata",
      "económico",
      "cheap",
      "cheapest",
      "affordable",
      "便宜",
      "平價",
      "平价",
      "安い",
    ],
    public: [
      "sinsersocio",
      "sinsocio",
      "sincuota",
      "nohacefaltasersocio",
      "nomembership",
      "nomembershiprequired",
      "public",
      "毋須入會",
      "毋须入会",
      "入会不要",
    ],
  }))
    if (words.includes(key)) return kind;
  return "";
}
export function isPast(p, now = Date.now()) {
  return Date.parse(p.date + "T" + p.time + ":00+08:00") <= now;
}
export function localTime(value) {
  if (document.documentElement.dataset.clock !== "12") return value;
  return value.replace(
    /\b([01]\d|2[0-3]):([0-5]\d)\b(?! [ap]m)/g,
    (_, h, m) => (+h % 12 || 12) + ":" + m + (+h >= 12 ? " pm" : " am"),
  );
}
export function formatTimes(root) {
  if (document.documentElement.dataset.clock !== "12") return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const n = walker.currentNode;
    if (
      !n.parentElement.closest(
        "input,textarea,#score,#rounds,#members,option",
      ) &&
      n.data.includes(":")
    )
      n.data = localTime(n.data);
  }
}
