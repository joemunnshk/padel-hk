import { simplify } from "./data.js";
import { label } from "./sports.js";
const tr = (en, zh, ja, es) => label(en, zh, simplify(zh), ja, es);
const list = (items) =>
  '<dl class="pbSteps">' +
  items
    .map(([tag, text]) => `<div><dt>${tag}</dt><dd>${text}</dd></div>`)
    .join("") +
  "</dl>";
const question = (q, a) =>
  `<details class="sail"><summary>${q}</summary><p>${a}</p></details>`;
export function learnMore(page) {
  if (page === "guide") {
    const kitchen = tr("Kitchen", "非截擊區", "キッチン", "Cocina");
    return `<h2>${tr("Your first three shots", "頭三拍", "最初の3球", "Tus tres primeros golpes")}</h2>
 <div class="pbLesson">
 <svg class="pbCourt" viewBox="0 0 200 406" aria-hidden="true">
 <rect width="200" height="406" rx="12" fill="#073b32"/>
 <rect x="20" y="20" width="160" height="352" fill="#147864"/>
 <rect x="20" y="140" width="160" height="112" fill="#dcf5bf"/>
 <path d="M20 20H180V372H20Z M20 140H180 M20 252H180 M100 20V140 M100 252V372" stroke="white" stroke-width="2" fill="none"/>
 <path d="M10 196H190" stroke="#073b32" stroke-width="5"/>
 <text x="100" y="176" text-anchor="middle" fill="#073b32" font-size="15" font-weight="700">${kitchen}</text>
 <path d="M143 389L54 70L55 322" fill="none" stroke="#073b32" stroke-width="4"/>
 <path d="M143 389L54 70L55 322" stroke="#f4ff87" stroke-width="2" stroke-dasharray="6 4" fill="none"/>
 ${[
   [143, 389],
   [54, 70],
   [55, 322],
 ]
   .map(
     ([x, y], i) =>
       `<circle cx="${x}" cy="${y}" r="13" fill="${i === 1 ? "#ffb362" : "#d3fa41"}"/><text x="${x}" y="${y + 5}" font-size="15" font-weight="800" fill="#073b32" text-anchor="middle">${i + 1}</text>`,
   )
   .join("")}
 </svg>
 ${list([
   [
     1,
     tr(
       "Serve from behind the right baseline. Aim for the far left box, past the kitchen line.",
       "站在右邊底線後發球，斜打至左方發球區，越過非截擊區線。",
       "右のベースライン後方から左奥へ。キッチンラインを越えます。",
       "Saca desde detrás de la línea de fondo derecha al cuadro izquierdo, más allá de la cocina.",
     ),
   ],
   [
     2,
     tr(
       "The receiver waits for one bounce, then returns deep. Both receivers can move up.",
       "接球方等球彈一次再回深球，兩人都可上網。",
       "レシーバーはワンバウンド後に深く返し、ペアで前へ。",
       "Deja botar el saque y devuelve al fondo. Los dos receptores pueden avanzar.",
     ),
   ],
   [
     3,
     tr(
       "The serving team waits for that return to bounce. After this shot, either side can volley outside the kitchen.",
       "發球方也要等回球落地。打完第三拍，雙方可在非截擊區外截擊。",
       "サーブ側もバウンドを待ちます。3球目の後は両組ともキッチンの外でボレーできます。",
       "El equipo que sacó espera un bote. Tras el tercer golpe se puede volear fuera de la cocina.",
     ),
   ],
 ])}</div>
 ${question(tr("Can I volley with a toe on the kitchen line?", "腳尖踩線可以截擊嗎？", "つま先がライン上でもボレーできる？", "¿Puedo volear pisando la línea de cocina?"), tr("No. The line counts, even if momentum takes you onto it after contact. You can step in to play a ball that bounced.", "不可以。擊球後因衝力踩線也算犯規。球落地後可以入區回球。", "いいえ。勢いで踏んでも反則です。バウンドした球は中で打てます。", "No. Incluso pisarla por inercia es falta. Puedes entrar para golpear una pelota que ha botado."))}
 ${question(tr("Who serves after 0–0–2?", "0–0–2 之後誰發球？", "0–0–2 の次は？", "¿Quién saca después de 0–0–2?"), tr("Win the rally and the same server moves left for 1–0–2. Lose it and the other team starts on the right at 0–0–1. Only the serving team scores. Play to 11 and win by two.", "贏球後同一人轉左發球，報 1–0–2。輸球則由對方右邊發球，報 0–0–1。只有發球方得分，先到 11 分並領先兩分勝。", "勝てば同じ人が左から1–0–2。負ければ相手が右から0–0–1。サーブ側だけが得点し、11点以上で2点差をつけると勝ちです。", "Si ganas, sacas desde la izquierda con 1–0–2. Si pierdes, saca el rival desde la derecha con 0–0–1. Solo puntúa quien saca. Se juega a 11 con dos de ventaja."))}
 <p><a href="https://usapickleball.org/rules/summary/">USA Pickleball ↗</a></p>`;
  }
  if (page === "local")
    return `<h2>${tr("Plan an hour for four", "四人打一小時", "4人で1時間", "Una hora entre cuatro")}</h2>${list(
      [
        [
          "HK$0",
          tr(
            "For a walk-in game at Bowen Road, agree on a backup court before setting off. Bring balls and a paddle each.",
            "寶雲道毋須預約，出發前先選後備場地。帶球和每人一拍。",
            "予約不要のボウエンロードなら予備の場所も決め、ボールと各自のパドルを持参。",
            "En Bowen Road no hay reserva. Acordad otra pista por si está ocupada y llevad pelotas y cuatro palas.",
          ),
        ],
        [
          "SmartPLAY",
          tr(
            "Search by venue, check the sport and time on the booking, then ask the centre whether you need your own net.",
            "按場地搜尋，核對運動和時段，再問場館是否需要自備球網。",
            "施設を検索し、種目と時間を確認。ネット持参の要否も施設に聞きましょう。",
            "Busca el recinto, comprueba el deporte y la hora y pregunta si hay que llevar red.",
          ),
        ],
        [
          "HK$480 ÷ 4",
          tr(
            "A HK$480 booking works out at HK$120 each. If two people rent paddles, add the rental only to their shares.",
            "例如場租 480 元，每人 120 元。有兩人租拍就各自加租金。",
            "例として480香港ドルのコートなら1人120香港ドル。レンタル代は借りた人だけに加算。",
            "Una pista de 480 HK$ sale a 120 HK$ cada uno. Suma el alquiler solo a quienes lo necesiten.",
          ),
        ],
      ],
    )}<a href="https://www.smartplay.lcsd.gov.hk/website/en/">SmartPLAY ↗</a>`;
  if (page === "ratings")
    return `<h2>${tr("Can a loss help?", "輸球也能升級？", "負けても上がる？", "¿Puedes subir aunque pierdas?")}</h2>${list(
      [
        [
          "5–11 → 9–11",
          tr(
            "Suppose you were expected to lose 5–11. You took nine points. That can lift your rating. Taking only three can lower it.",
            "假設預計輸 5–11，實際拿到 9 分，評級可能上升。只拿到 3 分則可能下降。",
            "5–11の予想に対して9点なら上がることも、3点なら下がることもあります。",
            "Si se esperaba un 5–11 y logras nueve puntos, puedes subir. Si solo consigues tres, puedes bajar.",
          ),
        ],
        [
          "2.0 + 5.0",
          tr(
            "Friends can book a private court together. For a 3.0–3.5 event neither player fits the band. Check whether the organiser uses individual or team ratings.",
            "朋友可自行租場同打。若活動限個人 3.0–3.5，兩人都不符合。先查清楚按個人還是組合評級。",
            "友人同士なら自由。個人3.0〜3.5限定なら両者とも対象外です。個人かペアの基準かを確認しましょう。",
            "Podéis jugar juntos en privado. Ninguno entra en una categoría individual de 3.0 a 3.5. Comprueba si cuenta el nivel individual o de pareja.",
          ),
        ],
      ],
    )}<a href="https://www.dupr.com/post/how-your-dupr-rating-is-calculated">DUPR ↗</a>`;
  return (
    list([
      [
        1967,
        tr(
          "The first permanent court goes up in a neighbour’s garden on Bainbridge Island.",
          "班布里奇島鄰居的花園建成首個永久球場。",
          "島の近所の庭に初の常設コートが完成。",
          "Se construye la primera pista permanente en el jardín de un vecino de Bainbridge.",
        ),
      ],
      [
        1976,
        tr(
          "Tukwila, Washington hosts the first known tournament.",
          "華盛頓州塔克維拉舉行首個有記錄的比賽。",
          "ワシントン州タクウィラで最初とされる大会。",
          "Tukwila, Washington, acoge el primer torneo conocido.",
        ),
      ],
      [
        1984,
        tr(
          "The new US amateur association publishes its first rulebook.",
          "美國業餘協會成立並出版首本規則手冊。",
          "米国のアマチュア協会が発足し、初の規則集を発行。",
          "La nueva asociación estadounidense publica su primer reglamento.",
        ),
      ],
      [
        2009,
        tr(
          "Nearly 400 players travel to Buckeye, Arizona for the first USAPA Nationals.",
          "近 400 人參加亞利桑那州首屆 USAPA 全國賽。",
          "アリゾナ州で初のUSAPA全米大会に約400人が参加。",
          "Casi 400 jugadores disputan el primer nacional de la USAPA en Arizona.",
        ),
      ],
      [
        2025,
        `<a href="https://www.ppatour-asia.com/wong-hong-kit-wins-homemade-hong-kong-open-title/">${tr("Hong Kong’s Jack Wong Hong Kit wins the men’s singles title at the Hong Kong Open.", "香港球手Wong Hong Kit贏得香港公開賽男單冠軍。", "香港のJack Wong Hong Kitが香港オープン男子単優勝。", "Jack Wong Hong Kit gana el individual masculino del Abierto de Hong Kong en casa.")} ↗</a>`,
      ],
    ]) + '<a href="https://usapickleball.org/about/">USA Pickleball ↗</a>'
  );
}
