import { label as l, kitLabel, sportButtons, sportNames } from "./sports.js";

// Keep each page's choice through a language change without changing court filters.
const choices = {};
export function pickSport(root, page, initial, onSelect, forcePadel = false) {
  const both = page === "events";
  const start = forcePadel
    ? "padel"
    : choices[page] ||
      (choices.last !== "both" && choices.last) ||
      (initial === "both" && !both ? "padel" : initial);
  const title = root.querySelector("h1");
  title.insertAdjacentHTML("afterend", sportButtons(start, both));
  const bar = title.nextElementSibling;
  function select(game) {
    choices[page] = game;
    for (const button of bar.children)
      button.setAttribute("aria-pressed", button.dataset.sport === game);
    onSelect(game);
  }
  for (const button of bar.children)
    button.onclick = () => {
      resetSports();
      choices.last = button.dataset.sport;
      select(button.dataset.sport);
    };
  select(start);
}
export function resetSports() {
  for (const page in choices) delete choices[page];
}
const link = (url, name, detail) =>
  `<p><a href="${url}">${name} ↗</a><br>${detail}</p>`;
let region = "world";
export function players(root, sport) {
  const h = root.querySelector("h1");
  const world = document.createElement("div");
  const heading = h.textContent;
  while (h.nextElementSibling && !h.nextElementSibling.matches(".backTop"))
    world.append(h.nextElementSibling);
  h.textContent = l(
    "Players to follow",
    "球手焦點",
    "球员焦点",
    "注目選手",
    "Jugadores destacados",
  );
  world.insertAdjacentHTML("afterbegin", `<h2>${heading}</h2>`);
  h.after(world);
  const areas = {
    world: l("World", "世界", "世界", "世界", "Mundo"),
    asia: l("Asia", "亞洲", "亚洲", "アジア", "Asia"),
    hk: l("Hong Kong", "香港", "香港", "香港", "Hong Kong"),
  };
  const highlights = {
    padel: {
      asia: link(
        "https://www.padelfip.com/2025/10/asia-final-8-womens-final-japan-triumphs-iran-ko-in-two-matches-indonesia-takes-third-place/",
        "Mizunuma & Tsukamoto",
        l(
          "Their 6–4, 7–5 win against Iran sealed the 2025 FIP Asia Padel Cup for Japan.",
          "以 6–4、7–5 擊敗伊朗，為日本贏得 2025 亞洲盃。",
          "以 6–4、7–5 击败伊朗，为日本赢得 2025 亚洲杯。",
          "イランに6–4、7–5で勝ち、2025年アジア杯の日本優勝を決めました。",
          "Ganaron 6–4 y 7–5 ante Irán y dieron a Japón la Copa de Asia de 2025.",
        ),
      ),
      hk:
        link(
          "https://hk.linkedin.com/company/hong-kong-padel-academy-limited",
          "Isabella Chan & Suki Law",
          l(
            "The Hong Kong pair reached the women’s doubles quarter-finals at the 2026 Asian Games.",
            "香港組合打入 2026 亞運女雙八強。",
            "香港组合打入 2026 亚运女双八强。",
            "2026年アジア大会の女子ダブルスで香港代表としてベスト8入り。",
            "La pareja de Hong Kong llegó a cuartos de final en los Juegos Asiáticos de 2026.",
          ),
        ) +
        link(
          "https://www.padelfip.com/wp-content/uploads/2025/12/FIP-SILVER-GO-PARK-HONG-KONG_-DRAW-WD.pdf",
          "Tung Yi Ha & Sin Man Helen Ho",
          l(
            "Women’s doubles draw · FIP Silver GO PARK Hong Kong 2026",
            "2026 香港 FIP Silver 女雙籤表",
            "2026 香港 FIP Silver 女双签表",
            "2026年香港 FIP Silver 女子ダブルス組み合わせ",
            "Cuadro femenino · FIP Silver Hong Kong 2026",
          ),
        ),
    },
    pickleball: {
      world:
        link(
          "https://europe.ppatour.com/abcs-of-the-2025-2026-ppa-tour-season-anna-leigh-and-bens-championships/",
          "Anna Leigh Waters & Ben Johns",
          l(
            "Two US stars to watch in mixed doubles. Waters medalled in all 46 events she played in the 2025–26 PPA season.",
            "美國混雙名將。Waters 在 2025–26 賽季參加的 46 個項目全部奪牌。",
            "美国混双名将。Waters 在 2025–26 赛季参加的 46 个项目全部夺牌。",
            "米国の混合ダブルスに注目。Watersは2025–26年の全46種目でメダルを獲得。",
            "Dos figuras de dobles mixtos de EE. UU. Waters logró medalla en las 46 pruebas que disputó en 2025–26.",
          ),
        ) +
        `<a href="https://www.ppatour.com/player-rankings/">${l("PPA rankings by discipline", "PPA 各項排名", "PPA 各项排名", "PPA 種目別ランキング", "Clasificación PPA por modalidad")} ↗</a>`,
      asia: link(
        "https://www.ppatour-asia.com/ninety-minutes-of-mayhem-truong-and-do-strike-gold/",
        "Hien Truong & Quan Do",
        l(
          "They lost the first game 11–13, then won 11–6, 11–4 to take the 2026 Ho Chi Minh City Open men’s doubles title.",
          "先失一局，再以 11–6、11–4 反勝，奪得 2026 胡志明市公開賽男雙冠軍。",
          "先失一局，再以 11–6、11–4 反胜，夺得 2026 胡志明市公开赛男双冠军。",
          "2026年ホーチミン大会の男子ダブルスで逆転優勝。11–13、11–6、11–4。",
          "Remontaron para ganar el dobles masculino en Ho Chi Minh en 2026 por 11–13, 11–6 y 11–4.",
        ),
      ),
      hk:
        link(
          "https://www.ppatour-asia.com/wong-hong-kit-wins-homemade-hong-kong-open-title/",
          "Jack Wong Hong Kit",
          l(
            "2025 Hong Kong Open men’s singles champion.",
            "2025 香港公開賽男單冠軍。",
            "2025 香港公开赛男单冠军。",
            "2025年香港オープン男子シングルス優勝。",
            "Campeón individual del Abierto de Hong Kong de 2025.",
          ),
        ) +
        link(
          "https://www.ppatour-asia.com/out-of-a-pickle-and-into-the-main-draw/",
          "Nok Yiu Tang & Kwan Wun Man",
          l(
            "The two Hong Kong singles players drew each other in the opening round of the 2026 Hong Kong Open.",
            "兩人在 2026 香港公開賽女單首輪上演香港內戰。",
            "两人在 2026 香港公开赛女单首轮上演香港内战。",
            "2026年香港オープン女子シングルス初戦で香港勢同士が対戦。",
            "Las dos jugadoras locales se cruzaron en la primera ronda de Hong Kong 2026.",
          ),
        ),
    },
  };
  world.insertAdjacentHTML(
    "beforebegin",
    `<div class="regions" role="group">${Object.entries(areas)
      .map(([k, v]) => `<button data-area="${k}">${v}</button>`)
      .join("")}</div><section id="spotlight"></section>`,
  );
  const panel = root.querySelector("#spotlight");
  function show(game) {
    for (const b of root.querySelectorAll("[data-area]")) {
      b.setAttribute("aria-pressed", region === b.dataset.area);
      b.onclick = () => {
        region = b.dataset.area;
        show(game);
      };
    }
    world.hidden = game !== "padel" || region !== "world";
    panel.hidden = !world.hidden;
    panel.innerHTML = world.hidden
      ? `<h2>${areas[region]} · ${sportNames()[game]}</h2>${game === "pickleball" && region === "world" ? rankings() : ""}${highlights[game][region]}`
      : "";
  }
  pickSport(root, "pros", sport, show);
}

export const opening = () => ({ points: [0, 0], side: 0, server: 2 });
export const won = ({ points: [a, b] }) =>
  Math.max(a, b) >= 11 && Math.abs(a - b) >= 2;
export function rally(state, winner) {
  if (won(state)) return state;
  const { points, side, server } = state;
  if (winner === side)
    return { ...state, points: points.map((n, i) => n + Number(i === side)) };
  return server === 1
    ? { ...state, server: 2 }
    : { ...state, side: 1 - side, server: 1 };
}
const history = [opening()];
export function gameTools(root, sport) {
  const jump = root.querySelector(".jump");
  const rotation = root.querySelector("#tool-rotation");
  const padel = [root.querySelector("h1").nextElementSibling];
  for (
    let node = jump.nextElementSibling;
    node !== rotation;
    node = node.nextElementSibling
  )
    padel.push(node);
  padel.push(
    root.querySelector("#tool-budget"),
    root.querySelector("#budget"),
    root.querySelector("#tool-rackets"),
    root.querySelector("#racket").closest(".kit"),
  );
  rotation.insertAdjacentHTML(
    "beforebegin",
    `<section id="pickleTools"><h2>${l("Doubles scorer", "雙打計分", "双打计分", "ダブルス得点表", "Marcador de dobles")}</h2>
 <p>${l("Only the serving team scores. Call your score, their score, then server 1 or 2. The opening team starts on server 2. First to 11, win by two.", "只有發球方得分。依次報發球方得分、對方得分、發球員編號。首輪由第 2 位開始。先到 11 分並領先兩分勝。", "只有发球方得分。依次报发球方得分、对方得分、发球员编号。首轮由第 2 位开始。先到 11 分并领先两分胜。", "得点はサーブ側のみ。自分、相手、サーバー番号の順にコール。最初は第2サーバー。11点以上で2点差で勝利。", "Solo puntúa quien sirve. Canta tus puntos, los del rival y el número de servidor. Se empieza con el segundo servidor. A 11 con dos de ventaja.")}</p>
 <div class="kit pbScore"><output aria-live="polite"></output><div>${["A", "B"].map((team) => `<button>${l(team + " won rally", team + " 贏此球", team + " 赢此球", team + " がラリーに勝利", team + " ganó el punto")}</button>`).join("")}</div><div><button>${l("Undo", "復原", "撤销", "戻す", "Deshacer")}</button><button>${l("New game", "新一局", "新一局", "新しいゲーム", "Nuevo partido")}</button></div></div>
 <h2>${l("First rally", "第一球", "第一球", "最初のラリー", "Primer intercambio")}</h2>
 <p>${l("Serve diagonally beyond the kitchen. Let the serve bounce, then let the return bounce too. You can step into the kitchen to play a bounce. Keep out when volleying, even as you follow through.", "斜線發球越過非截擊區。發球及接發回球都要先落地。可入區打落地球，截擊後亦不可因慣性踏入區內。", "斜线发球越过非截击区。发球及接发回球都要先落地。可入区打落地球，截击后也不可因惯性踏入区内。", "対角線にキッチンを越えてサーブ。サーブとリターンはバウンド後に返します。キッチンではバウンド後のみ打てます。ボレーの勢いで入るのも反則。", "Saca en diagonal más allá de la cocina. Deja botar el saque y también la devolución. Puedes entrar para jugar tras un bote. Al volear, ni el impulso puede llevarte dentro.")}</p>
 <a href="https://usapickleball.org/pickleball-skills/level-one/how-to-play-pickleball/">USA Pickleball ↗</a> · <a href="#equipment">${kitLabel()} →</a></section>`,
  );
  const panel = root.querySelector("#pickleTools");
  const fit = l(
    "Choose a paddle",
    "選球拍",
    "选球拍",
    "パドル選び",
    "Elige pala",
  );
  panel.insertAdjacentHTML(
    "beforeend",
    `<div class="kit" id="tool-paddles"><label>${fit}<select id="paddleFit"><option value="control">${l("Control", "控制", "控制", "コントロール", "Control")}</option><option value="reach">${l("Reach", "延伸距離", "延伸距离", "リーチ", "Alcance")}</option></select></label><output></output></div>`,
  );
  const paddle = panel.querySelector("#paddleFit");
  paddle.onchange = () =>
    (paddle.closest(".kit").querySelector("output").textContent =
      paddle.value === "control"
        ? l(
            "Try a wide face for more forgiving contact on soft shots.",
            "試闊拍面，輕擊更易控制。",
            "试宽拍面，轻击更易控制。",
            "幅広のパドルで軽いショットを試しましょう。",
            "Prueba una pala ancha para controlar golpes suaves.",
          )
        : l(
            "Try an elongated paddle and check you can still react quickly at the net.",
            "試長拍，確認網前反應仍靈活。",
            "试长拍，确认网前反应仍灵活。",
            "長めのパドルでネット際の反応を確認。",
            "Prueba una pala alargada y comprueba tu rapidez en la red.",
          ));
  paddle.onchange();
  const [a, b, undo, reset] = panel.querySelectorAll("button");
  function draw() {
    const state = history.at(-1),
      { points, side, server } = state,
      team = "AB"[side];
    const call = won(state)
      ? l(
          team + " wins",
          team + " 勝",
          team + " 胜",
          team + " の勝利",
          "Gana " + team,
        )
      : l(
          team + " serves",
          team + " 發球",
          team + " 发球",
          team + " サーブ",
          "Saca " + team,
        ) +
        " · " +
        [points[side], points[1 - side], server].join("–");
    panel.querySelector("output").innerHTML =
      `<strong>A ${points[0]} – ${points[1]} B</strong>${call}`;
    a.disabled = b.disabled = won(state);
    undo.disabled = history.length === 1;
  }
  [a, b].forEach(
    (btn, i) =>
      (btn.onclick = () => {
        history.push(rally(history.at(-1), i));
        draw();
      }),
  );
  undo.onclick = () => {
    history.pop();
    draw();
  };
  reset.onclick = () => {
    history.push(opening());
    draw();
  };
  draw();
  pickSport(
    root,
    "tools",
    sport,
    (game) => {
      panel.hidden = game === "padel";
      padel.forEach((n) => {
        const current = n.id ? root.querySelector("#" + n.id) : n;
        current.hidden = !panel.hidden;
      });
      for (const a of jump.children)
        a.hidden = !panel.hidden && a.hash !== "#tools/rotation";
    },
    ["#tools/rackets", "#tools/scoring", "#tools/rules", "#tools/budget"].includes(
      location.hash,
    ),
  );
}

function rankings() {
  const men = [
    ["Ben Johns", "17,030"],
    ["Hayden Patriquin", "12,735"],
    ["Gabriel Tardio", "12,593.8"],
    ["Christian Alshon", "12,202.5"],
    ["JW Johnson", "10,516.9"],
  ];
  const women = [
    ["Anna Leigh Waters", "20,380"],
    ["Anna Bright", "16,452.5"],
    ["Jorja Johnson", "10,731.3"],
    ["Tyra Hurricane Black", "10,652.5"],
    ["Rachel Rohrabacher", "8,630"],
  ];
  const table = (group, rows) =>
    `<table><caption>${group} · Top 5</caption><thead><tr><th>#</th><th>${l("Player", "球手", "球员", "選手", "Jugador")}</th><th>${l("Points", "積分", "积分", "ポイント", "Puntos")}</th></tr></thead><tbody>${rows.map(([name, pts], i) => `<tr><td>${i + 1}</td><td>${name}</td><td>${pts}</td></tr>`).join("")}</tbody></table>`;
  return `<p><a href="https://europe.ppatour.com/rankings/">PPA · Overall WPR ↗</a> · 2026-12-31<br>${l("Overall points combine singles, doubles and mixed doubles. Each discipline also has its own ranking.", "總積分綜合單打、雙打及混雙，各項亦有獨立排名。", "总积分综合单打、双打及混双，各项也有独立排名。", "総合はシングルス、ダブルス、混合の成績を含みます。種目別の順位もあります。", "El total combina individuales, dobles y mixtos. Cada modalidad también tiene su clasificación.")}</p><div class="pbRanks">${table(l("Men", "男子", "男子", "男子", "Hombres"), men)}${table(l("Women", "女子", "女子", "女子", "Mujeres"), women)}</div>`;
}
