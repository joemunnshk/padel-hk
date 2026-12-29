import { stations, paths, fares } from "./rail-data.js";
import { t, zh } from "./data.js";
import { clock, crossings, taxi } from "./planner.js";
export const name = (k) => stations[k][Number(zh)];
const names = {
  AEL: t("Airport Express", "機場快綫"),
  EAL: t("East Rail", "東鐵綫"),
  TCL: t("Tung Chung", "東涌綫"),
  TKL: t("Tseung Kwan O", "將軍澳綫"),
  TML: t("Tuen Ma", "屯馬綫"),
  ISL: t("Island", "港島綫"),
  KTL: t("Kwun Tong", "觀塘綫"),
  TWL: t("Tsuen Wan", "荃灣綫"),
  SIL: t("South Island", "南港島綫"),
  DRL: t("Disneyland Resort", "迪士尼綫"),
  walk: t("Walk", "步行"),
};
// Approximate minutes between successive stations in rail-data.js order.
const times = {
  AEL: [2, 14, 8, 3],
  DRL: [5],
  EAL: [6, 2, 5, 3, 6, 4, 3, 2, 5, 3, 4, 5, 2],
  ISL: [3, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
  KTL: [3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 4, 2],
  TML: [
    3, 4, 3, 3, 4, 6, 5, 4, 3, 3, 3, 2, 2, 2, 2, 2, 4, 4, 3, 2, 2, 2, 3, 2, 2,
    3,
  ],
  TCL: [10, 7, 4, 4, 3, 2, 3],
  TKL: [2, 2, 3, 2, 4, 2],
  TWL: [2, 2, 2, 2, 3, 2, 2, 2, 2, 2, 2, 2, 2, 4, 2],
  SIL: [2, 2, 2, 4],
  LMC: [6],
  LHP: [7],
  RAC: [4],
  walk: [7],
};
const graph = Object.fromEntries(Object.keys(stations).map((k) => [k, []]));
for (const [id, stops] of Object.entries({
  ...paths,
  walk: ["CEN", "HOK"],
  foot: ["TST", "ETS"],
})) {
  const line = { LMC: "EAL", LHP: "TKL", RAC: "EAL", foot: "walk" }[id] || id;
  for (let i = 1; i < stops.length; i++) {
    const a = stops[i - 1],
      b = stops[i],
      min = id === "foot" ? 10 : times[id][i - 1];
    if (!min) throw Error(id + a + b);
    graph[a].push({ to: b, line, min });
    graph[b].push({ to: a, line, min });
  }
}
function rail(origin) {
  const queue = [{ to: origin, line: "", min: 0, legs: [] }],
    seen = new Set(),
    best = {};
  while (queue.length) {
    queue.sort((a, b) => b.min - a.min);
    const current = queue.pop(),
      key = current.to + current.line;
    if (seen.has(key)) continue;
    seen.add(key);
    best[current.to] ??= current;
    for (const { to, line, min } of graph[current.to]) {
      if (to === "RAC" || to === "LMC" || to === "LOW") continue;
      if (
        line === "AEL" &&
        !(
          ["AIR", "AWE"].includes(origin) &&
          (!current.line || current.line === "AEL")
        )
      )
        continue;
      const legs = current.legs.slice(),
        same =
          line === current.line &&
          !(origin === "LHP" && current.to === "TKO" && to === "HAH");
      if (same) legs.pop();
      legs.push({ line, to });
      const wait =
        same || line === "walk" ? 0 : current.line ? 5 : line === "AEL" ? 6 : 3;
      queue.push({ to, line, min: current.min + min + wait, legs });
    }
  }
  return best;
}
// Station, connection, wait, ride, walk, adult fare, indicative road km for a taxi from the station.
const links = {
  pm: [["KAT", "", 0, 0, 6, 0]],
  tp: [["TAK", "", 0, 0, 3, 0]],
  gp: [
    ["WKS", "581", 8, 8, 4, 5.1, 3],
    ["UNI", "582", 10, 16, 4, 9.7, 9],
  ],
  sk: [["HAH", "101M", 6, 20, 12, 10.9, 11]],
  mw: [["TSY", "NR330", 7, 15, 6, 13.8, 10]],
  db: [
    ["SUN", "DB03R", 10, 25, 6, 17.6],
    ["TUC", "DB01R", 15, 25, 6, 17.6],
  ],
};
const mins = (n) => n + t(" min", " 分鐘");
export function journeys(origin, plan) {
  const routes = rail(origin);
  const via = (station, extra, cost, tail, km) => {
    const { legs, min } = routes[station];
    const railFare =
      fares[origin]?.[station] ??
      (origin === "AIR"
        ? { TSY: 73, KOW: 105, HOK: 120 }[
            legs.filter((l) => l.line === "AEL").at(-1)?.to
          ]
        : null);
    const steps = [
      name(origin),
      ...legs.map(
        (l) =>
          names[l.line] +
          (!zh && !["walk", "AEL"].includes(l.line) ? " Line" : "") +
          " → " +
          name(l.to),
      ),
      tail,
    ];
    const alt = km
      ? t("Taxi from ", "的士由") +
        name(station) +
        t(" instead of bus", "出發代替巴士") +
        " · ≈ " +
        km +
        " km · HK$" +
        taxi(km, 0, 0) +
        t(" before tolls and waiting", "，未計隧道費及等候")
      : "";
    return {
      min: min + extra,
      fare: railFare == null ? null : +(railFare + cost).toFixed(1),
      steps: steps.join(" · "),
      alt,
    };
  };
  return Object.fromEntries(
    Object.entries(links).map(([id, choices]) => {
      const options = choices.map(
        ([station, bus, wait, ride, walk, cost, km]) =>
          via(
            station,
            wait + ride + walk,
            cost,
            (bus
              ? bus +
                " (" +
                mins(wait) +
                t(" wait + ", " 等候 + ") +
                mins(ride) +
                ") · "
              : "") +
              names.walk +
              " " +
              mins(walk),
            km,
          ),
      );
      if (plan && ["mw", "db"].includes(id)) {
        const { last, ride, walk, mw, start } = crossings({ id }, plan);
        if (last != null)
          for (const station of ["CEN", "HOK"]) {
            const pier = station === "CEN" ? 15 : 10;
            const extra = pier + 5 + start - 15 - last;
            options.push(
              via(
                station,
                extra,
                mw ? 36 : 55.8,
                names.walk +
                  " " +
                  mins(pier) +
                  " · " +
                  t("Pier ", "碼頭 ") +
                  (mw ? 2 : 3) +
                  " · " +
                  clock(last) +
                  t(" ferry ", " 渡輪 ") +
                  mins(ride) +
                  " · " +
                  names.walk +
                  " " +
                  mins(walk),
              ),
            );
          }
      }
      options.sort((a, b) => a.min - b.min);
      return [id, options[0]];
    }),
  );
}
export function summary(route) {
  return (
    "≈ " +
    mins(route.min) +
    " · " +
    (route.fare == null
      ? t("Check fare", "請查票價")
      : "HK$" + route.fare.toFixed(1))
  );
}
export function itinerary(route) {
  if (!route) return "";
  return (
    '<section class="journey"><strong>' +
    summary(route) +
    "</strong><p>" +
    route.steps +
    "</p>" +
    (route.alt ? "<small>" + route.alt + "</small>" : "") +
    "</section>"
  );
}
export function picker(root, choose) {
  const input = root.querySelector("input"),
    list = root.querySelector(".stops");
  const normalize = (s) => s.toLowerCase().replace(/[\s.-]/g, "");
  input.oninput = () => {
    const term = normalize(input.value);
    const codes = Object.keys(stations)
      .filter((k) =>
        [k, ...stations[k]].some((v) => normalize(v).includes(term)),
      )
      .sort(
        (a, b) =>
          Number(normalize(name(b)).startsWith(term)) -
            Number(normalize(name(a)).startsWith(term)) ||
          name(a).localeCompare(name(b), zh ? "zh-HK" : "en"),
      );
    list.innerHTML =
      codes
        .map(
          (k) =>
            '<button data-code="' +
            k +
            '">' +
            name(k) +
            "<small>" +
            stations[k][Number(!zh)] +
            "</small></button>",
        )
        .join("") || t("No stations found", "找不到車站");
    list.scrollTop = 0;
  };
  input.oninput();
  input.onkeydown = (e) => {
    if (e.key === "Enter") list.querySelector("button")?.click();
    if (e.key === "ArrowDown") {
      e.preventDefault();
      list.querySelector("button")?.focus();
    }
  };
  list.onclick = (e) => {
    const btn = e.target.closest("button");
    if (btn) choose(btn.dataset.code);
  };
  input.focus();
}
