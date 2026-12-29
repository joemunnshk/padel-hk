import { t } from "./data.js";
import { origins, name, journeys, itinerary } from "./transit.js";
import { quote, estimate, today } from "./planner.js";

const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
const key = "padel-game-v1";
const valid = (k) => (Object.hasOwn(origins, k) ? k : "");
export const defaults = () => ({
  date: today(),
  time: "18:00",
  duration: 60,
  players: 4,
  courts: 1,
  rackets: 0,
  balls: 0,
  guests: 0,
});
export function parsePlan(q) {
  const p = defaults();
  for (const k in p) {
    const v = q.get(k);
    if (v != null && v !== "") p[k] = typeof p[k] === "number" ? Number(v) : v;
  }
  if (
    !/^\d{4}-\d\d-\d\d$/.test(p.date) ||
    p.date < today() ||
    p.date > "2027-12-31" ||
    !Number.isFinite(Date.parse(p.date)) ||
    new Date(p.date).toISOString().slice(0, 10) !== p.date ||
    !/^(0[7-9]|1\d|2[0-3]):(00|30)$/.test(p.time) ||
    ![60, 90, 120].includes(p.duration)
  )
    return;
  for (const [k, max] of Object.entries({
    players: 32,
    courts: 7,
    rackets: 32,
    balls: 12,
    guests: 31,
  }))
    if (!Number.isInteger(p[k]) || p[k] < 0 || p[k] > max) return;
  if (!p.players || !p.courts || p.rackets > p.players || p.guests >= p.players)
    return;
  return p;
}
export function loadGame() {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    const plan = parsePlan(
      new URLSearchParams({
        ...data.plan,
        date: data.plan.date < today() ? today() : data.plan.date,
      }),
    );
    if (plan)
      return {
        plan,
        origin: valid(data.origin),
        people: Array.from({ length: plan.players }, (_, i) => ({
          label: String(data.people[i]?.label || "").slice(0, 28),
          from: valid(data.people[i]?.from),
        })),
        goal: data.goal,
      };
  } catch {}
}
export function saveGame(data) {
  try {
    if (data) localStorage.setItem(key, JSON.stringify(data));
    else localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}
export const goals = {
  get total() {
    return t("Shortest combined travel", "總車程最短");
  },
  get fair() {
    return t("Minimise the longest trip", "最遠一程最短");
  },
  get cost() {
    return t("Lowest group cost", "全組費用最低");
  },
  get balance() {
    return t("Balance time & cost", "平衡時間和費用");
  },
};
export function groupFields(p, people, origin, goal) {
  return `<section class="roster"><b>${t("Who’s playing?", "參加者")}</b><output id="rotation"></output><button id="auto" type="button">${t("Auto-select courts", "自動選擇球場數")}</button>
 <details id="friends" ${people.some((x) => x.from || x.label) ? "open" : ""}><summary>${t("Add names & starting points", "姓名及出發地點")}</summary>
 <small>${t("Leave a place blank to use ", "留空即使用 ")}${origin ? name(origin) : t("no travel estimate", "不計交通")}. ${t("Names stay on this device.", "姓名只儲存在此裝置。")}</small>
 <datalist id="places">${Object.keys(origins)
   .sort((a, b) => name(a).localeCompare(name(b)))
   .map((k) => `<option value="${name(k)}">${k}</option>`)
   .join("")}</datalist>
 <div id="members"></div><button type="button" id="plus">${t("+ Add player", "＋加人")}</button></details>
 <label>${t("Rank courts by", "排序方式")}<select id="goal">${Object.entries(
   goals,
 )
   .map(
     ([k, v]) =>
       `<option value="${k}" ${goal === k ? "selected" : ""}>${v}</option>`,
   )
   .join("")}</select></label>
 <small>${t("Travel uses one-way minutes and twice the outbound fare. Balance gives equal weight to average travel time and cost. Missing journeys and unpublished fees are excluded.", "車程為單程，來回車費按去程兩倍估算。平衡模式平均考慮時間和費用。不包括缺少的行程或未公布費用。")}</small>
 <button type="button" id="forget">${t("Forget saved plan", "清除已儲存的計劃")}</button></section>`;
}
export function bindGroup(form, people) {
  const get = (id) => form.querySelector("#" + id),
    f = form.elements,
    rows = get("members");
  const read = () =>
    [...rows.children].map((row) => ({
      label: row.children[0].value.trim(),
      from: row.children[1].dataset.code || "",
    }));
  function add(person = {}) {
    const i = rows.children.length + 1;
    const row = document.createElement("div");
    row.innerHTML = `<input aria-label="${t("Name", "姓名")} ${i}" placeholder="${t("Player", "球員")} ${i}" maxlength="28" value="${esc(person.label || "")}"><input aria-label="${t("From", "出發")} ${i}" list="places" placeholder="${t("From", "出發地")}" value="${person.from ? name(person.from) : ""}" data-code="${person.from || ""}"><button type="button" aria-label="${t("Remove", "移除")} ${i}">×</button>`;
    const place = row.children[1];
    place.oninput = () => {
      const s = place.value.trim().toLowerCase();
      const code =
        s &&
        Object.keys(origins).find(
          (k) =>
            name(k).toLowerCase() === s ||
            k.toLowerCase() === s ||
            origins[k].some((x) => x.toLowerCase() === s),
        );
      place.dataset.code = code || "";
      place.setCustomValidity(
        s && !code
          ? t("Select a listed starting point.", "請選單上的地點。")
          : "",
      );
    };
    row.lastChild.onclick = () => {
      row.remove();
      f.players.value = rows.children.length;
      resize();
    };
    rows.append(row);
  }
  let manual = +f.courts.value !== suggested();
  function suggested() {
    return Math.max(1, Math.min(7, Math.floor(+f.players.value / 4)));
  }
  function resize() {
    if (!manual) f.courts.value = suggested();
    form.dataset.manual = String(manual);
    const n = +f.players.value;
    while (rows.children.length > n) rows.lastChild.remove();
    while (rows.children.length < n) add();
    Array.from(rows.children).forEach((row, i) => {
      row.children[0].placeholder = t("Player ", "球員 ") + (i + 1);
      row.lastChild.disabled = n === 1;
      row.lastChild.setAttribute(
        "aria-label",
        t("Remove player ", "移除球員 ") + (i + 1),
      );
    });
    for (const k of ["rackets", "guests"]) {
      const max = n - Number(k === "guests");
      f[k].value = Math.min(+f[k].value, max);
      for (const option of f[k].options) option.disabled = +option.value > max;
    }
    get("plus").disabled = n >= 32;
    const capacity = 4 * Math.min(Math.floor(n / 4), Number(f.courts.value)),
      rest = Math.max(0, n - capacity);
    get("rotation").textContent =
      n < 4
        ? t("Fewer than four players · practice only", "少於四人，適合練習")
        : n +
          t(" players · ", " 人 · ") +
          capacity +
          t(" playing · ", " 人上場 · ") +
          rest +
          t(" resting", " 人輪休") +
          " · ≈ " +
          Math.round((+f.duration.value * capacity) / n) +
          t(" min each", " 分鐘／人") +
          (4 * Number(f.courts.value) > n
            ? t(" · short of full doubles", " · 人數不足雙打")
            : "");
  }
  people.slice(0, +f.players.value).forEach(add);
  resize();
  f.players.onchange = f.duration.onchange = resize;
  f.courts.onchange = () => {
    manual = true;
    resize();
  };
  get("auto").onclick = () => {
    manual = false;
    resize();
  };
  get("plus").onclick = () => {
    f.players.value = +f.players.value + 1;
    resize();
    rows.lastChild.firstChild.focus();
  };
  form.addEventListener(
    "invalid",
    (e) => {
      if (rows.contains(e.target)) get("friends").open = true;
    },
    true,
  );
  return read;
}
export function calculate(clubs, p, people, origin) {
  const cache = new Map();
  const players = Array.from({ length: p.players }, (_, i) => {
    const from = people[i]?.from || origin;
    if (from && !cache.has(from)) cache.set(from, journeys(from, p));
    return {
      label: esc(people[i]?.label || t("Player ", "球員 ") + (i + 1)),
      route: cache.get(from),
    };
  });
  const results = {};
  for (const c of clubs) {
    const q = quote(c, p);
    const trips = players.map((x) => ({ ...x, r: x.route?.[c.id] }));
    const total = trips.reduce((n, x) => n + (x.r?.min || 0), 0);
    const max = Math.max(...trips.map((x) => x.r?.min || 0));
    const fares = trips.reduce((n, x) => n + 2 * (x.r?.fare || 0), 0);
    const missing = trips.filter((x) => x.r?.fare == null).length;
    const session = q.total ?? q.floor;
    const cost = session == null ? Infinity : session + fares;
    results[c.id] = {
      total,
      max,
      fair: max + total / 100000,
      cost,
      trips,
      missing,
      fares,
      session,
      from: !!q.floor,
      gearExtra: c.id !== "mw" && (p.balls || (p.rackets && c.id !== "sk")),
    };
  }
  const feasible = Object.values(results).filter((v) => isFinite(v.cost));
  for (const r of feasible) {
    const scaled = (k) => {
      const a = feasible.map((x) => x[k]);
      return (r[k] - Math.min(...a)) / (Math.max(...a) - Math.min(...a) || 1);
    };
    r.balance = scaled("total") + scaled("cost");
  }
  return results;
}
const money = (n) => "HK$" + (Number.isInteger(n) ? n : n.toFixed(2));
export function breakdown(c, p, r, full = false) {
  if (!r || !isFinite(r.cost)) return estimate(c, p);
  const cost = `<b>${r.from ? t("From ", "低至 ") : "≈ "}${money(r.cost / p.players)} ${t("each", "每人")}</b> · ${money(r.cost)} ${t("group", "全組")}<small>${t("Session ", "場費及附加費 ")}${money(r.session)}${r.missing === p.players ? t(" · Travel excluded", " · 未計交通") : " + " + t("return fares ", "來回車費 ") + money(r.fares)}${r.gearExtra ? t(" · gear extra", " · 器材另計") : ""}${r.missing && r.missing < p.players ? t(" · missing fares for ", " · 欠車費人數 ") + r.missing : ""}</small>${r.total ? `<small>${t("Average ", "平均 ")}${Math.round(r.total / r.trips.filter((x) => x.r).length)} min · ${t("longest ", "最遠 ")}${r.max} min</small>` : ""}`;
  if (!full) return cost;
  return (
    cost +
    `<details><summary>${t("Court costs & individual journeys", "場租及個人行程")}</summary>${estimate(c, p)}${r.trips.map((x) => `<p><b>${x.label}</b> · ${x.r?.fare == null ? t("Travel excluded", "未計交通") : money(r.session / p.players + 2 * x.r.fare) + t(" incl. own return trip", " 連個人來回車費")}</p>${itinerary(x.r)}`).join("")}</details>`
  );
}
