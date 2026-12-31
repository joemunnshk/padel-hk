import { t, tr } from "./data.js";
import { coach } from "./visit.js";
import { membership } from "./planner.js";

export const arrival = (c) =>
  ({
    mw: t(
      "Follow signs for Noah’s Stadium under the bridge. Bring your Playbypoint confirmation. You can skip theme park admission.",
      "沿指示到橋下運動場，準備好 Playbypoint 確認，毋須購買樂園門票。",
    ),
    db: t(
      "Meet the adult member at DBRC reception near DB Plaza. Settle any guest fee before play. Club Siena is a separate location.",
      "在愉景廣場附近的會所接待處與成年會員會合，先付訪客費。請勿前往海澄湖畔會所。",
    ),
    pm: t(
      "Take the AIRSIDE lift to 6/F and confirm your padel court at reception. Check your credit balance before travelling.",
      "乘 AIRSIDE 升降機到六樓，向接待處確認場號，出發前確認積分。",
    ),
    tp: t(
      "Leave Tai Koo at A1. Check the booking for the court number and whether it has a roof before heading over.",
      "由太古站 A1 出口前往。出發前確認場號及是否有上蓋。",
    ),
    sk: t(
      "Use the Wang Kong Tsuen address on your booking. Allow time to collect rental rackets before the 90-minute session.",
      "使用預約上的橫江村地址，預留時間在90分鐘場次前領取球拍。",
    ),
    gp: t(
      "Get off at GO PARK Sai Sha. Check your Playbypoint court number. For four players you need a doubles court.",
      "於西沙 GO PARK 下車，確認 Playbypoint 場號。四人請預訂雙打場。",
    ),
  })[c.id];
export function guides(clubs) {
  const by = (id) => clubs.find((c) => c.id === id);
  const link = (id) => `<a href="#club/${id}">${by(id).name}</a>`;
  const costs = clubs
    .slice()
    .sort((a, b) => a.price / (a.minutes || 60) - b.price / (b.minutes || 60))
    .map(
      (c) =>
        `<tr><td>${link(c.id)}</td><td>HK$${(c.price * 60) / (c.minutes || 60)}<small>${c.minutes ? "90 min" : ""}</small></td><td>${tr(c.access)}</td></tr>`,
    )
    .join("");
  const lessons = {
    mw: t(
      "Look for programmes under Ma Wan Sports. Check the session level and whether rackets are included before signing up.",
      "於馬灣運動場查看課程，報名前確認程度及是否提供球拍。",
    ),
    gp: t(
      "The One Padel Academy offers regular group classes and private coaching at GO PARK. Book via Playbypoint.",
      "The One Padel Academy 提供恆常小組及私人訓練，可經 Playbypoint 預約。",
    ),
    sk: t(
      'New to padel? <a href="https://book.padelplus.com.hk/programs/padeldiscovery">Padel Discovery</a> lists HK$160 for a beginner session with up to four students per coach. Check the next date and fee.',
      '<a href="https://book.padelplus.com.hk/programs/padeldiscovery">Padel Discovery</a> 初學課每名教練最多四人，列價 HK$160，請確認最新日期及收費。',
    ),
    tp: t(
      "Choose Taikoo Place in PADEL+ programmes. Confirm whether a pass is needed for the class and which courts are covered.",
      "在 PADEL+ 選太古坊，確認課堂是否需要會籍及場地有否上蓋。",
    ),
  };
  return {
    local: `<h1>${t("Where to play padel in Hong Kong", "香港打板式網球好去處")}</h1>
 <h2>${t("Where’s cheapest?", "哪裏場租最低？")}</h2><p>${t("Starting rates in HKD for one court per hour. Ma Wan’s opening offer and GO PARK’s estimated rates need a check at booking. A 90-minute slot in Sai Kung starts at HK$480.", "每場每小時港幣起價。馬灣開幕優惠及西沙參考價請在預約時確認。西貢每節90分鐘 HK$480 起。")}</p><table><thead><tr><th>${t("Venue", "場地")}</th><th>${t("From", "起價")}</th><th>${t("Booking", "預約")}</th></tr></thead><tbody>${costs}</tbody></table>
 <h2>${t("A weekend visit without a membership", "旅客免會籍之選")}</h2><p>${link("mw")} · ${t("Four players on a weekend pay HK$50 each for one hour under the offer. With four rental rackets and a pack of balls, budget HK$113.75 each before travel.", "週末優惠一小時四人每位 HK$50，加租四支球拍及一筒球後每位 HK$113.75，另計車費。")}</p><p>${link("gp")} · ${t("Choose a full-size court and register a booking account. Ask about rental before taking the bus.", "選擇標準場，先註冊帳戶，乘車前確認租拍。")}</p>
 <h2>${t("Rainy days and short MTR walks", "雨天及港鐵沿線")}</h2><p>${link("pm")} · ${t("Indoors at Kai Tak. A member needs eligible credits.", "啟德室內場，須合資格會員積分。")} ${link("tp")} · ${t("Near Tai Koo A1. Check that your booking is for one of the three roofed courts.", "近太古 A1，請確認已訂三個有蓋場之一。")}</p>
 <h2>${t("Who needs a pass?", "會費比較")}</h2>${clubs.map((c) => `<p>${link(c.id)} · ${membership(c)}</p>`).join("")} <h2>${t("Monthly budget", "每月預算")}</h2><section class="kit" id="budget">${[t("Your share per visit incl. travel (HK$)", "每次個人費用連車費"), t("Visits per month", "每月次數"), t("Annual membership (HK$)", "年費")].map((s, i) => `<label>${s}<input type="number" value="${[100, 4, 0][i]}" min="0" step="any"></label>`).join("")}<output></output></section>`,
    coaching: `<h1>${t("Padel coaching in Hong Kong", "香港板式網球教練及課程")}</h1><p>${t("For a first lesson ask about group size, equipment, court hire and the language used on court. Confirm the price per student.", "首次上課前，確認人數、器材、場租、教學語言及每位收費。")}</p>
<h2>The One Padel Academy</h2>
<p><strong>Rayco Ramsés</strong> · ${t("Hong Kong head coach. Certified by the Spanish Padel Federation.", "香港總教練，持西班牙板式網球總會認證。")}</p>
<p><strong>Robert Moore</strong> · ${t("PadelMBA certified. Coaches in Cantonese, English and Mandarin.", "PadelMBA 認證，可用廣東話、英語和普通話教學。")}</p>
<p><strong>Nikhel Narwani</strong> · ${t("Hong Kong padel coach with a background in football coaching.", "香港板式網球教練，曾任足球教練。")}</p>
<a href="https://www.theoneacademy.net/padel-coaching-in-hong-kong">${t("Coach profiles and enquiries", "教練簡介及查詢")}</a>
<p>${t("Check the coach, venue and private rate before booking.", "訂課前請先確認教練、地點及私人課收費。")}</p>${Object.keys(
      lessons,
    )
      .map((id) => `<h2>${link(id)}</h2><p>${lessons[id]}</p>${coach(by(id))}`)
      .join("")}`,
    rules: `<h1>${t("Rules & scoring", "規則與計分")}</h1><p><a href="#local">${t("Hong Kong court guide", "香港球場指南")}</a> · <a href="#coaching">${t("Coaching", "教練")}</a> · <a href="#guide">${t("First game", "新手指南")}</a></p>
 <h2>${t("How to play", "比賽規則")}</h2><svg class="courtDiagram" role="img" aria-label="${t("Serve diagonally into the opposite service box", "斜線發球至對角發球區")}" viewBox="0 0 400 210"><rect x="4" y="4" width="392" height="202" rx="4" fill="#08735a"/><path d="M200 105H337V200H200Z" fill="#c8f344"/><path d="M63 6V204M337 6V204M63 105H337M200 4V206" stroke="white" stroke-width="3"/><path d="M43 51L296 159" stroke="#fff" stroke-width="4" stroke-dasharray="6 5"/><g fill="#083930" stroke="white" stroke-width="2"><circle cx="43" cy="51" r="10"/><circle cx="296" cy="159" r="9"/></g></svg>
 <p>${t("Bounce the ball behind your service line, then strike at or below waist height into the diagonal box. You have two attempts. A serve that bounces in the box then hits the wire fence is a fault. Glass after the bounce is fine.", "於發球線後讓球落地彈起，在腰部或以下擊球至對角發球區。每分有兩次機會。發球落在區內後撞鐵網屬失誤，撞玻璃則可以。")}</p>
 <p>${t("Let the serve bounce before returning. During a rally you can volley or play off your glass after the first bounce. Return before the second bounce. Your shot must land on the other side’s floor before touching their wall or fence.", "接發球要先等球落地。對打時可截擊，或讓球落地一次再碰己方玻璃，在第二次落地前回球。回球要先落在對方地面才可碰對方牆或網。")}</p>
 <a href="https://www.padelfip.com/wp-content/uploads/2025/12/FIP_Rules-of-Padel-1.pdf">${t("Official FIP rules", "國際總會規則")}</a>
 <h2>${t("Score a set", "單盤計分")}</h2><p>${t("Advantage scoring. At 6–6, play to seven and win by two.", "採用佔先制，6–6 時搶七，須領先兩分。")}</p><section class="kit" id="score"></section>`,
    rotation: ` <h2>Americano / Mexicano</h2><p>${t("Enter one name per line. Americano rotates partners. Mexicano groups similar scores after round one. Rest turns come first. Enter each team’s points after every round.", "每行一個名字。Americano 輪換拍檔，Mexicano 由第二輪起按積分分組，優先平均輪休。每輪後填寫各隊得分。")}</p>
 <section class="kit"><label>${t("Players", "球員")}<textarea id="names" rows="5"></textarea></label><label>${t("Courts", "球場")}<input id="nc" type="number" min="1" max="7" value="1"></label><select aria-label="Format" id="format"><option>Americano</option><option>Mexicano</option></select><button id="startRound">${t("Generate rounds", "編排場次")}</button><div id="rounds"></div></section>`,
    racketGuide: ` <h2>${t("Which racket should I try?", "怎樣選球拍？")}</h2><section class="kit"><select id="racket" aria-label="${t("Playing style", "打法")}"><option>${t("Beginner or control", "初學或控球")}</option><option>${t("All-round", "全面型")}</option><option>${t("Attacking", "進攻型")}</option></select><output id="shape"></output></section>`,
  };
}

export function point(state, i) {
  const { games, points } = state;
  if (
    Math.max(...games) >= 6 &&
    (Math.abs(games[0] - games[1]) >= 2 || Math.max(...games) === 7)
  )
    return;
  const tie = games[0] === 6 && games[1] === 6;
  points[i]++;
  if (points[i] >= (tie ? 7 : 4) && points[i] - points[1 - i] >= 2) {
    games[i]++;
    points.fill(0);
  }
}
export function draw(roster, n, ranked, history) {
  const queue = roster
    .slice()
    .sort(
      (a, b) =>
        a.played - b.played || (ranked ? b.score - a.score : 0) || a.id - b.id,
    );
  const teams = [];
  const rest = queue.splice(Math.floor(Math.min(queue.length, n * 4) / 4) * 4);
  if (ranked) queue.sort((a, b) => b.score - a.score);

  while (n-- && queue.length >= 4) {
    const a = queue.shift();
    const index = ranked
      ? 2
      : queue.reduce(
          (best, b, i) =>
            (history[a.id + ":" + b.id] || 0) <
            (history[a.id + ":" + queue[best].id] || 0)
              ? i
              : best,
          0,
        );
    const b = queue.splice(index, 1)[0],
      c = queue.shift(),
      d = queue.shift();
    teams.push([a, b, c, d]);
  }
  return { teams, rest };
}
export function interactive(people, plan) {
  const el = (id) => document.getElementById(id);
  const scores = [{ games: [0, 0], points: [0, 0] }];
  function paint() {
    const { games: g, points: p } = scores.at(-1);
    const over =
      Math.max(...g) >= 6 &&
      (Math.abs(g[0] - g[1]) >= 2 || Math.max(...g) === 7);
    const pts =
      g[0] === 6 && g[1] === 6
        ? p
        : p.map((v, i) =>
            Math.min(...p) >= 3
              ? v > p[1 - i]
                ? "AD"
                : "40"
              : [0, 15, 30, 40][v],
          );
    el("score").innerHTML =
      `<output>${g.join(" – ")} · ${over ? t("Set complete", "完盤") : pts.join(" : ")}</output><button data-i="0">A +1</button><button data-i="1">B +1</button><button id="undo">${t("Undo", "復原")}</button><button id="clearSet">${t("Reset", "重設")}</button>`;
    el("score")
      .querySelectorAll("[data-i]")
      .forEach((b) => {
        b.disabled = over;
        b.onclick = () => {
          let state = structuredClone(scores.at(-1));
          point(state, +b.dataset.i);
          scores.push(state);
          paint();
        };
      });
    el("undo").onclick = () => {
      if (scores.length > 1) scores.pop();
      paint();
    };
    el("clearSet").onclick = () => {
      scores.length = 1;
      paint();
    };
  }
  el("score").translateGame = paint;
  paint();
}
export function setupRotation(people, plan) {
  const el = (id) => document.getElementById(id);
  el("names").value = Array.from(
    { length: Math.max(4, plan.players) },
    (_, i) => people[i]?.label || t("Player ", "球員 ") + (i + 1),
  ).join("\n");
  el("nc").value = plan.courts;
  el("startRound").onclick = () => {
    const roster = el("names")
      .value.split("\n")
      .map((s) => s.trim())
      .filter(Boolean)
      .map((label, id) => ({
        id,
        name: label.replaceAll("&", "&amp;").replaceAll("<", "&lt;"),
        score: 0,
        played: 0,
      }));
    const n = +el("nc").value,
      ranked = el("format").selectedIndex,
      history = {},
      box = el("rounds");
    if (
      roster.length < 4 ||
      roster.length > 32 ||
      !Number.isInteger(n) ||
      n < 1 ||
      n > 7
    ) {
      box.textContent = t(
        "Choose 4–32 players and 1–7 courts.",
        "請選4至32人及1至7個球場。",
      );
      return;
    }
    let round = 0;
    function next() {
      const { teams, rest } = draw(roster, n, ranked && round > 0, history);
      round++;
      box.translateGame = () => {
        const wait = box.querySelector(".rest");
        if (wait)
          wait.textContent =
            t("Rest · ", "輪休 · ") + rest.map((x) => x.name).join(", ");
        box.querySelector("h3").textContent = t("Round ", "第 ") + round;
        box
          .querySelectorAll("p")
          .forEach((p, i) => (p.textContent = t("Court ", "球場 ") + (i + 1)));
        box.querySelector("button").textContent = t(
          "Record & continue",
          "記錄並繼續",
        );
      };
      box.innerHTML =
        `<h3>${t("Round ", "第 ")}${round}</h3>` +
        teams
          .map(
            (team, i) =>
              `<p>${t("Court ", "球場 ")}${i + 1}</p>` +
              [0, 2]
                .map(
                  (j) =>
                    `<label>${team[j].name} + ${team[j + 1].name}<input required min="0" max="999" type="number"></label>`,
                )
                .join(""),
          )
          .join("") +
        (rest.length
          ? '<span class="rest">' +
            t("Rest · ", "輪休 · ") +
            rest.map((x) => x.name).join(", ") +
            "</span>"
          : "") +
        `<button>${t("Record & continue", "記錄並繼續")}</button><ol>${roster
          .slice()
          .sort((a, b) => b.score - a.score)
          .map((x) => `<li>${x.name} · ${x.score}</li>`)
          .join("")}</ol>`;
      box.querySelector("button").onclick = () => {
        const inputs = [...box.querySelectorAll("input")];
        if (inputs.some((i) => !i.reportValidity())) return;
        teams.forEach((team, i) =>
          team.forEach((p, j) => {
            p.score += +inputs[i * 2 + Math.floor(j / 2)].value;
            p.played++;
            const k = p.id + ":" + team[j ^ 1].id;
            history[k] = (history[k] || 0) + 1;
          }),
        );
        next();
      };
    }
    next();
  };
}
export function setupBudget() {
  const el = (id) => document.getElementById(id);
  el("budget").oninput = () => {
    const values = [...el("budget").querySelectorAll("input")];
    const [cost, count, fee] = values.map((v) => +v.value);
    el("budget").querySelector("output").value = values.every(
      (v) => v.validity.valid,
    )
      ? "HK$" + (cost * count + fee / 12).toFixed(2) + t(" per month", " 每月")
      : "—";
  };
  el("budget").oninput();
}
export function setupRacket() {
  const el = (id) => document.getElementById(id);
  el("racket").onchange = () =>
    (el("shape").value = [
      t(
        "Try a round, low-balance racket with a generous sweet spot.",
        "試圓形低平衡點、甜區大的球拍。",
      ),
      t(
        "Try a teardrop shape with medium balance.",
        "試水滴形、中平衡點球拍。",
      ),
      t(
        "Demo a head-heavy diamond shape and check how quickly you can defend with it.",
        "試鑽石形、重心偏前球拍，留意防守反應。",
      ),
    ][el("racket").selectedIndex]);
  el("racket").onchange();
}
