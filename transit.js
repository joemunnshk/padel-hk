import { stations, paths, fares } from "./rail-data.js";
import { t, zh, convert, locale, simplify } from "./data.js";
import { clock, crossings, taxi } from "./planner.js";
import { areas, districts } from "./areas.js";
export const origins = {
  ...stations,
  ...Object.fromEntries(
    Object.entries(areas).map(([k, v]) => [k, v.slice(1, 3)]),
  ),
};
const districtFor = Object.fromEntries(
  Object.entries(districts).flatMap(([id, d]) =>
    d[2].split(" ").map((k) => [k, id]),
  ),
);
export const name = (k) => convert(origins[k][Number(zh)]);
export const landmark = (k) => convert(areas[k]?.[3 + Number(zh)]);
export const mapOrigin = (k) =>
  origins[k][0] +
  (areas[k] ? ", " + areas[k][3] : " MTR Station") +
  ", Hong Kong";

const names = {
  get AEL() {
    return t("Airport Express", "機場快綫");
  },
  get EAL() {
    return t("East Rail", "東鐵綫");
  },
  get TCL() {
    return t("Tung Chung", "東涌綫");
  },
  get TKL() {
    return t("Tseung Kwan O", "將軍澳綫");
  },
  get TML() {
    return t("Tuen Ma", "屯馬綫");
  },
  get ISL() {
    return t("Island", "港島綫");
  },
  get KTL() {
    return t("Kwun Tong", "觀塘綫");
  },
  get TWL() {
    return t("Tsuen Wan", "荃灣綫");
  },
  get SIL() {
    return t("South Island", "南港島綫");
  },
  get DRL() {
    return t("Disneyland Resort", "迪士尼綫");
  },
  get walk() {
    return t("Walk", "步行");
  },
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
function fromStation(origin, plan) {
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
          (locale === "en" && !["walk", "AEL"].includes(l.line)
            ? " Line"
            : "") +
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
  if (route.local) return names.walk + " · ≈ " + mins(route.min);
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
// Local walks start at the landmark in the picker. Avoid sending residents
// off the island to a rail station and back to reach their own court.
const walks = {
  "ma-wan": ["mw", 8],
  "park-island": ["mw", 25],
  "discovery-bay": ["db", 6],
  "db-north": ["db", 38],
  "sai-kung": ["sk", 12],
  "taikoo-shing": ["tp", 6],
  "san-po-kong": ["pm", 14],
};
export function journeys(origin, plan) {
  if (!areas[origin]) return fromStation(origin, plan);
  const [, , , , , station, service, wait, ride, fare, walk] = areas[origin];
  const start = name(origin) + " · " + landmark(origin);
  const ferry = service.startsWith("Pier");
  const label = ferry
    ? t("Ferry to Central ", "渡輪往中環 ") +
      service.replace("Pier ", t("Pier ", "碼頭 "))
    : service;
  const connection = label
    ? label +
      " (" +
      mins(wait) +
      t(" wait + ", " 等候 + ") +
      mins(ride) +
      ") · "
    : "";
  const prefix =
    start + " · " + connection + names.walk + " " + mins(walk) + " → ";
  const result = fromStation(station, plan);
  for (const route of Object.values(result)) {
    route.min += wait + ride + walk;
    route.fare =
      fare == null || route.fare == null
        ? null
        : +(route.fare + fare).toFixed(1);
    route.steps = prefix + route.steps;
  }
  if (walks[origin]) {
    const [id, min] = walks[origin];
    result[id] = {
      min,
      local: true,
      fare: 0,
      steps: start + " · " + names.walk + " " + mins(min),
    };
  }
  if (["science-park", "pak-shek-kok"].includes(origin)) {
    const ride = origin === "science-park" ? 21 : 25;
    result.gp = {
      min: ride + 14,
      fare: 12.3,
      steps:
        start +
        " · 582 (" +
        mins(10) +
        t(" wait + ", " 等候 + ") +
        mins(ride) +
        ") → GO PARK · " +
        names.walk +
        " " +
        mins(4),
    };
  }
  if (origin === "sai-kung") {
    result.gp = {
      min: 51,
      fare: 11.6,
      steps:
        start +
        " · " +
        names.walk +
        " " +
        mins(6) +
        " → " +
        t("Sai Kung bus terminus", "西貢巴士總站") +
        " · 99 → " +
        name("WKS") +
        " · 581 → GO PARK · " +
        names.walk +
        " " +
        mins(4),
    };
  }
  // Compare departures towards Central with the bus link for island residents.
  if (plan && ["ma-wan", "park-island", "discovery-bay"].includes(origin)) {
    const mw = origin !== "discovery-bay",
      pierWalk = origin === "ma-wan" ? 20 : origin === "park-island" ? 0 : 4;
    const {
      back,
      ride,
      start: game,
    } = crossings({ id: mw ? "mw" : "db" }, plan);
    const connections = fromStation("HOK", plan);
    for (const [id, route] of Object.entries(connections)) {
      if (id === "db" || id === "mw") continue;
      const sailing = back
        .filter((m) => m >= 300 && m + ride + 10 + route.min <= game - 15)
        .at(-1);
      if (sailing == null) continue;
      const min = game - 15 - sailing + 5 + pierWalk;
      if (min < result[id].min)
        result[id] = {
          ...route,
          min,
          fare: +(route.fare + (mw ? 36 : 55.8)).toFixed(1),
          steps:
            start +
            " · " +
            (pierWalk ? names.walk + " " + mins(pierWalk) + " → " : "") +
            clock(sailing) +
            t(" ferry to Central", " 渡輪往中環") +
            " · " +
            names.walk +
            " " +
            mins(10) +
            " → " +
            route.steps,
        };
    }
  }
  return result;
}
const normalize = (s) =>
  s
    .toLowerCase()
    .replace(/\b(and|district)\b/g, "")
    .replace(/[\s.’'&-]/g, "");
export function matches(text, district = "") {
  const term = normalize(text);
  const rank = (k) =>
    origins[k].some((v) => normalize(v) === term) ||
    k.toLowerCase() === term ||
    (areas[k]?.[11] && normalize(areas[k][11]) === term)
      ? 0
      : origins[k].some((v) => normalize(v).startsWith(term))
        ? 1
        : 2;
  return Object.keys(origins)
    .filter((k) => {
      const a = areas[k],
        d = a?.[0] || districtFor[k];
      if (district && district !== d) return false;
      return [
        k,
        ...origins[k],
        ...(a ? [a[3], a[4], a[11] || ""] : []),
        ...districts[d].slice(0, 2),
      ].some(
        (v) =>
          normalize(v).includes(term) || normalize(simplify(v)).includes(term),
      );
    })
    .sort(
      (a, b) =>
        rank(a) - rank(b) ||
        name(a).localeCompare(name(b), zh ? "zh-HK" : "en"),
    );
}
export function picker(root, choose) {
  const input = root.querySelector("input"),
    list = root.querySelector(".stops"),
    select = root.querySelector("select");
  for (const [k, d] of Object.entries(districts))
    select.add(new Option(convert(d[Number(zh)]), k));
  input.oninput = select.onchange = () => {
    const codes = matches(input.value, select.value);
    list.innerHTML =
      codes
        .map(
          (k) =>
            `<button data-code="${k}"><span>${name(k)}<small>${landmark(k) || t("MTR station", "港鐵站")}</small></span><small>${origins[k][Number(!zh)]}</small></button>`,
        )
        .join("") ||
      t(
        "No matches. Try a different district or area.",
        "沒有結果，請嘗試其他區域或地點。",
      );
    list.scrollTop = 0;
  };
  input.oninput();
  input.onkeydown = (e) => {
    if (e.key === "Enter" && !e.isComposing) {
      e.preventDefault();
      list.querySelector("button")?.click();
    }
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
