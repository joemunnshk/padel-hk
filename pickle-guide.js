import { learnMore } from "./pickle-learning.js";
import { label as l, sportNames } from "./sports.js";
import { pickSport } from "./sport-sections.js";

export function guidesForBoth(root, page, sport) {
  const topics = {
    guide: [
      l(
        "Your first game",
        "第一次打球",
        "第一次打球",
        "初めてのゲーム",
        "Tu primer partido",
      ),
      l(
        "For doubles, bring four players, four paddles and a pickleball. Dink City includes basic paddles and balls. At 212HK, add rentals when booking.",
        "雙打需四人、四支拍和一個匹克球。Dink City 包基本球拍及球，212HK 可訂場時加租。",
        "双打需四人、四支拍和一个匹克球。Dink City 含基本球拍及球，212HK 可订场时加租。",
        "ダブルスは4人、パドル4本とボール1個。Dink Cityは用具込み。212HKは予約時にレンタルできます。",
        "Para dobles hacen falta cuatro personas, cuatro palas y una pelota. Dink City incluye material básico. En 212HK añade el alquiler al reservar.",
      ),
      l(
        "Serve diagonally. The serve and return must each bounce once. Start the doubles scorer at 0–0–2 and tap the team that wins each rally.",
        "斜線發球。發球和接發球都須先落地一次。雙打由 0–0–2 開始，每球按勝方計分。",
        "斜线发球。发球和接发球都须先落地一次。双打由 0–0–2 开始，每球按胜方计分。",
        "対角線にサーブ。サーブとリターンはバウンドさせます。0–0–2から始め、ラリーに勝ったチームをタップ。",
        "Saca en diagonal. Deja botar el saque y la devolución. Empieza con 0–0–2 y pulsa el equipo que gane cada jugada.",
      ),
      "#rules/pickleball",
      l(
        "Rules & scorer",
        "規則及計分",
        "规则及计分",
        "ルールと採点",
        "Reglas y marcador",
      ),
    ],
    local: [
      l(
        "Where to play",
        "去哪裡打球",
        "去哪里打球",
        "コートガイド",
        "Dónde jugar",
      ),
      l(
        "For a free game, try Bowen Road Temporary Playground in Wan Chai. It’s first come, first served. At Tuen Mun Park bring a net. Canton Road Playground requires SmartPLAY booking.",
        "灣仔寶雲道臨時遊樂場免費，先到先得。屯門公園須自備球網。廣東道遊樂場須用 SmartPLAY 預約。",
        "湾仔宝云道临时游乐场免费，先到先得。屯门公园须自备球网。广东道游乐场须用 SmartPLAY 预约。",
        "湾仔のBowen Roadは無料で先着順。屯門公園にはネットを持参。広東道はSmartPLAYで予約します。",
        "Bowen Road en Wan Chai es gratis por orden de llegada. En Tuen Mun Park lleva red. Reserva Canton Road por SmartPLAY.",
      ),
      l(
        "Rain forecast? Filter for indoor courts. At LCSD sports centres, check that the session allows pickleball before paying.",
        "有雨？篩選室內場。康文署體育館付款前先確認該時段可打匹克球。",
        "有雨？筛选室内场。康文署体育馆付款前先确认该时段可打匹克球。",
        "雨の日は屋内で絞り込み、LCSDではピックルボール枠を確認しましょう。",
        "Si llueve, filtra por pistas cubiertas. Comprueba que la sesión de LCSD sea de pickleball antes de pagar.",
      ),
      "?sport=pickleball&free=1#courts",
      l("Free courts", "免費場地", "免费场地", "無料コート", "Pistas gratis"),
    ],
    ratings: [
      l(
        "Player ratings",
        "球員評級",
        "球员评级",
        "選手レーティング",
        "Niveles de juego",
      ),
      l(
        "DUPR is a pickleball rating system. NR means unrated. Create a profile and play a rated club game, or log a recreational match and ask the other players to validate it. Singles and doubles are rated separately.",
        "DUPR 是匹克球評級系統。NR 表示未評級。註冊後參加球會評級賽，或自行輸入友誼賽結果並請其他球員確認。單雙打分開評級。",
        "DUPR 是匹克球评级系统。NR 表示未评级。注册后参加球会评级赛，或自行输入友谊赛结果并请其他球员确认。单双打分开评级。",
        "DUPRのNRは未評価です。登録後、クラブの対象試合に参加するか、練習試合を登録し参加者に承認を依頼します。単複は別評価です。",
        "NR en DUPR significa sin nivel. Crea un perfil y juega un partido puntuable o registra un amistoso y pide que los demás lo validen. Individuales y dobles puntúan por separado.",
      ),
      l(
        "Against closely matched players, beating the expected score can raise your rating even in defeat. Friends of different levels can play together. Check the entry range for organised sessions.",
        "雙方程度接近時，即使落敗，得分高於預期也可能升級。朋友可跨級打球，活動則要看報名限制。",
        "双方程度接近时，即使落败，得分高于预期也可能升级。朋友可跨级打球，活动则要看报名限制。",
        "実力が近い場合、予想以上に得点すれば負けても上がることがあります。友人同士は自由ですが大会の参加条件を確認しましょう。",
        "Con niveles similares, superar el resultado previsto puede subir tu nivel incluso si pierdes. Entre amigos podéis mezclar niveles. Consulta los límites de cada evento.",
      ),
      "https://www.dupr.com/post/how-your-dupr-rating-is-calculated",
      "DUPR ↗",
    ],
    history: [
      l("How it started", "起源", "起源", "誕生の物語", "Orígenes"),
      l(
        "Bainbridge Island, Washington · 1965. Joel Pritchard and Bill Bell improvised a game with table tennis paddles, a plastic ball and a badminton net.",
        "1965 年，美國華盛頓州班布里奇島。Joel Pritchard 和 Bill Bell 用乒乓球拍、塑膠球和羽毛球網創作新遊戲。",
        "1965 年，美国华盛顿州班布里奇岛。Joel Pritchard 和 Bill Bell 用乒乓球拍、塑料球和羽毛球网创造新游戏。",
        "1965年、米国ベインブリッジ島。Joel PritchardとBill Bellは卓球ラケットとプラスチック球、バドミントンネットで遊び始めました。",
        "Isla de Bainbridge, Washington, 1965. Joel Pritchard y Bill Bell improvisaron con palas de ping-pong, una pelota de plástico y una red de bádminton.",
      ),
      l(
        "Barney McCallum helped develop the rules. The family dog Pickles came along years later.",
        "Barney McCallum 參與制定規則。家犬 Pickles 幾年後才加入家庭。",
        "Barney McCallum 参与制定规则。家犬 Pickles 几年后才加入家庭。",
        "Barney McCallumもルール作りに参加。愛犬Picklesが来たのは数年後です。",
        "Barney McCallum ayudó a crear las reglas. El perro Pickles llegó años después.",
      ),
      "https://usapickleball.org/pickleball-stories/how-pickleball-got-its-name/",
      "USA Pickleball ↗",
    ],
  };
  const title = root.querySelector("h1");
  if (page === "coaching" || page === "equipment") {
    const start = root.querySelector("h2"),
      second = start.parentElement.querySelectorAll(":scope > h2")[1];
    if (page === "coaching") title.nextElementSibling.hidden = true;
    const initial = location.hash.split("/")[1] || sport;
    pickSport(root, page, initial, (key) => {
      let pickle = true;
      for (
        let n = start;
        n && !n.matches(".backTop");
        n = n.nextElementSibling
      ) {
        if (n === second) pickle = false;
        n.hidden = pickle !== (key === "pickleball");
      }
    });
    return;
  }
  const [heading, a, b, url, link] = topics[page];
  // Short shared titles keep the masthead stable when switching sports.
  const previous = title.innerHTML;
  title.textContent = heading;
  const padel = document.createElement("div");
  while (
    title.nextElementSibling &&
    !title.nextElementSibling.matches(".backTop")
  )
    padel.append(title.nextElementSibling);
  if (page === "history" || page === "ratings")
    padel.insertAdjacentHTML("afterbegin", `<h2>${previous}</h2>`);
  title.after(padel);
  const pb = document.createElement("div");
  pb.innerHTML = `<p>${a}</p><p>${b}</p>${learnMore(page)}<div class="links"><a href="${url}">${link}</a><a href="?sport=pickleball#courts">${sportNames().pickleball} · ${l("Find a court", "找場地", "找场地", "コート検索", "Buscar pista")} →</a></div>`;
  if (page === "ratings") {
    const skills = [
      l(
        "Serve and return consistently",
        "穩定發球和接發",
        "稳定发球和接发",
        "サーブとリターンが安定",
        "Sacar y restar con regularidad",
      ),
      l(
        "Keep a soft rally near the kitchen",
        "在非截擊區線連續輕擊",
        "在非截击区线连续轻击",
        "キッチン前でラリーできる",
        "Mantener intercambios suaves junto a la cocina",
      ),
      l(
        "Move forward with my partner",
        "與拍檔一起上網",
        "与搭档一起上网",
        "ペアで前進できる",
        "Subir en pareja",
      ),
    ];
    pb.insertAdjacentHTML(
      "beforeend",
      `<details class="sail"><summary>${l("Which game should I join?", "我適合哪種場次？", "我适合哪种场次？", "どのゲームに参加する？", "¿En qué partida participar?")}</summary>${skills.map((s) => `<label><input type="checkbox">${s}</label>`).join("")}<output></output></details>`,
    );
    const box = pb.querySelector(".sail");
    box.onchange = () =>
      (box.querySelector("output").textContent = !box.querySelector("input")
        .checked
        ? l(
            "Try a beginner lesson.",
            "試初學課。",
            "试初学课。",
            "初心者レッスン",
            "Prueba una clase inicial.",
          )
        : box.querySelector("input:not(:checked)")
          ? l(
              "Try a beginner social.",
              "試新手友誼場。",
              "试新手友谊场。",
              "初心者交流会",
              "Prueba una partida de iniciación.",
            )
          : l(
              "Ask about intermediate open play.",
              "查詢中級開放場。",
              "查询中级开放场。",
              "中級の交流会に相談",
              "Pregunta por partidas intermedias.",
            ));
    box.onchange();
  }
  padel.after(pb);
  pickSport(root, page, sport, (key) => {
    padel.hidden = key === "pickleball";
    pb.hidden = !padel.hidden;
  });
}
